using System;
using UnityEngine;
using GrowUp.Data;

namespace GrowUp.Core
{
    public class GameEngineManager : MonoBehaviour
    {
        public static GameEngineManager Instance { get; private set; }

        [Header("State")]
        public GameState state = new GameState();
        public DataLoader dataLoader = new DataLoader();

        // Eventos para atualização da UI
        public event Action<GameState> OnStateUpdated;
        public event Action<string> OnTimelineLogged;
        public event Action OnWW2Completed;

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
            DontDestroyOnLoad(gameObject);

            dataLoader.LoadAllData();
        }

        private void Start()
        {
            StartRandomLife();
        }

        // ==========================================================================
        // 1. CÁLCULO DE IDADE EXATA & BISSEXTOS
        // ==========================================================================
        public int GetDaysInMonth(int year, int month)
        {
            int absYear = Math.Abs(year);
            bool isLeap = (absYear % 4 == 0 && absYear % 100 != 0) || (absYear % 400 == 0);
            int[] monthDays = { 31, isLeap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31 };
            int index = Mathf.Clamp(month - 1, 0, 11);
            return monthDays[index];
        }

        public (int currentYear, int month, int day) GetExactCurrentDate()
        {
            int year = state.year;
            int dayOfYear = Mathf.Max(1, state.day);
            int month = 1;
            int dayOfMonth = dayOfYear;

            for (int m = 1; m <= 12; m++)
            {
                int dim = GetDaysInMonth(year, m);
                if (dayOfMonth <= dim)
                {
                    month = m;
                    break;
                }
                dayOfMonth -= dim;
            }
            if (month > 12) month = 12;
            return (year, month, dayOfMonth);
        }

        public ExactAgeResult CalculateExactAge()
        {
            var bDate = state.birthDate;
            var cDate = GetExactCurrentDate();

            int years = cDate.currentYear - bDate.year;
            int months = cDate.month - bDate.month;
            int days = cDate.day - bDate.day;

            if (days < 0)
            {
                months -= 1;
                int prevMonth = cDate.month - 1;
                int prevMonthYear = cDate.currentYear;
                if (prevMonth < 1)
                {
                    prevMonth = 12;
                    prevMonthYear -= 1;
                }
                int dim = GetDaysInMonth(prevMonthYear, prevMonth);
                days += dim;
            }

            if (months < 0)
            {
                years -= 1;
                months += 12;
            }

            if (years < 0)
            {
                years = 0; months = 0; days = 0;
            }

            return new ExactAgeResult
            {
                years = years,
                months = months,
                days = days,
                currentYear = cDate.currentYear
            };
        }

        // ==========================================================================
        // 2. AVANÇO DO TEMPO E CAP DA 2ª GUERRA MUNDIAL (1945)
        // ==========================================================================
        public void AdvanceTime(int days)
        {
            if (!state.isAlive) return;

            // Cap estrito da 2ª Guerra em 1945
            if (state.currentEra == "WorldWar2" && state.year >= 1945)
            {
                TriggerWW2EndVictory();
                return;
            }

            state.day += days;
            state.attributes.energy = Mathf.Min(100, state.attributes.energy + (days / 10));

            if (state.day >= 365)
            {
                int yearsPassed = state.day / 365;
                state.ageYears += yearsPassed;
                state.year += yearsPassed;
                state.day %= 365;

                AddTimelineLog($"🎂 Virada de Ano: {state.year}!");

                // Cap de encerramento em 1945
                if (state.currentEra == "WorldWar2" && state.year >= 1945)
                {
                    state.year = 1945;
                    TriggerWW2EndVictory();
                    return;
                }

                AddTimelineLog($"🎂 Você completou {state.ageYears} anos de idade (Ano {state.year}).");
            }

            NotifyUIUpdate();
        }

        private void TriggerWW2EndVictory()
        {
            state.year = 1945;
            state.isAlive = false;
            state.ww2Completed = true;
            AddTimelineLog("🕊️ FIM DA 2ª GUERRA MUNDIAL (1945): As hostilidades cessaram! Sua jornada em tempos de guerra foi concluída.");
            OnWW2Completed?.Invoke();
            NotifyUIUpdate();
        }

        // ==========================================================================
        // 3. CRIAÇÃO DE PERSONAGENS E MODOS DE JOGO
        // ==========================================================================

        /// <summary>
        /// Gera uma vida 100% fictícia e anônima sem misturar figuras famosas.
        /// </summary>
        public void StartRandomLife()
        {
            state = new GameState();
            string[] eras = { "StoneAge", "MiddleAges", "IndustrialAge", "WorldWar1", "WorldWar2", "ModernAge" };
            state.currentEra = eras[UnityEngine.Random.Range(0, eras.Length)];

            bool isWW2 = state.currentEra == "WorldWar2";
            state.ageYears = isWW2 ? 18 : 0;
            state.year = isWW2 ? 1939 : GetEraStartYear(state.currentEra);

            state.birthDate = new BirthDate
            {
                year = state.year - state.ageYears,
                month = UnityEngine.Random.Range(1, 13),
                day = UnityEngine.Random.Range(1, 29)
            };

            SampleRandomAttributes();
            AddTimelineLog($"🎲 Nova Vida Aleatória iniciada em {state.year} ({state.currentEra})!");
            NotifyUIUpdate();
        }

        /// <summary>
        /// Inicia o modo dedicado da 2ª Guerra Mundial restrito aos 8 países permitidos.
        /// </summary>
        public void StartWW2Life(string countryId)
        {
            string[] allowedCountries = { "usa", "germany", "ussr", "china", "uk", "brazil", "japan", "italy" };
            if (Array.IndexOf(allowedCountries, countryId.ToLower()) < 0)
            {
                countryId = "brazil";
            }

            state = new GameState();
            state.currentEra = "WorldWar2";
            state.isWW2Mode = true;
            state.ww2CountryId = countryId;
            state.year = 1939;
            state.ageYears = 18;

            state.birthDate = new BirthDate
            {
                year = 1921,
                month = UnityEngine.Random.Range(1, 13),
                day = UnityEngine.Random.Range(1, 29)
            };

            SampleRandomAttributes();
            AddTimelineLog($"💥 Modo 2ª Guerra Mundial iniciado ({countryId.ToUpper()}) no ano de 1939 (18 Anos)!");
            NotifyUIUpdate();
        }

        private void SampleRandomAttributes()
        {
            state.attributes.health = UnityEngine.Random.Range(70, 100);
            state.attributes.intelligence = UnityEngine.Random.Range(40, 85);
            state.attributes.happiness = UnityEngine.Random.Range(60, 95);
            state.attributes.appearance = UnityEngine.Random.Range(45, 85);
            state.attributes.reputation = UnityEngine.Random.Range(40, 70);
            state.attributes.discipline = UnityEngine.Random.Range(40, 80);
            state.attributes.luck = UnityEngine.Random.Range(30, 90);

            state.money = UnityEngine.Random.Range(50, 500);
        }

        private int GetEraStartYear(string era)
        {
            switch (era)
            {
                case "StoneAge": return -5000;
                case "MiddleAges": return 1200;
                case "IndustrialAge": return 1870;
                case "WorldWar1": return 1914;
                case "WorldWar2": return 1939;
                case "ModernAge": return 2020;
                default: return 2000;
            }
        }

        public void AddTimelineLog(string message)
        {
            Debug.Log($"📜 [Timeline] {message}");
            OnTimelineLogged?.Invoke(message);
        }

        public void NotifyUIUpdate()
        {
            OnStateUpdated?.Invoke(state);
        }
    }
}
