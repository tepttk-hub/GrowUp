using UnityEngine;
using UnityEngine.UI;
using TMPro;
using GrowUp.Core;

namespace GrowUp.UI
{
    public class GameHUDUI : MonoBehaviour
    {
        [Header("Header Badge & Labels")]
        public TextMeshProUGUI ageYearBadgeText;
        public TextMeshProUGUI fullNameText;
        public TextMeshProUGUI subTitleText;
        public TextMeshProUGUI heritageText;

        [Header("Attribute Bars (Fill Images)")]
        public Image fillHealth;
        public Image fillIntelligence;
        public Image fillHappiness;
        public Image fillAppearance;
        public Image fillEnergy;
        public Image fillReputation;
        public Image fillDiscipline;

        [Header("Time Advance Buttons")]
        public Button btnDay;
        public Button btnWeek;
        public Button btnMonth;
        public Button btn6Months;
        public Button btnYear;

        [Header("Timeline Feed")]
        public TextMeshProUGUI timelineLogFeedText;

        private void OnEnable()
        {
            if (GameEngineManager.Instance != null)
            {
                GameEngineManager.Instance.OnStateUpdated += RefreshUI;
                GameEngineManager.Instance.OnTimelineLogged += AppendTimelineLog;
            }

            SetupButtons();
        }

        private void OnDisable()
        {
            if (GameEngineManager.Instance != null)
            {
                GameEngineManager.Instance.OnStateUpdated -= RefreshUI;
                GameEngineManager.Instance.OnTimelineLogged -= AppendTimelineLog;
            }
        }

        private void SetupButtons()
        {
            if (btnDay != null) btnDay.onClick.AddListener(() => AdvanceTime(1));
            if (btnWeek != null) btnWeek.onClick.AddListener(() => AdvanceTime(7));
            if (btnMonth != null) btnMonth.onClick.AddListener(() => AdvanceTime(30));
            if (btn6Months != null) btn6Months.onClick.AddListener(() => AdvanceTime(180));
            if (btnYear != null) btnYear.onClick.AddListener(() => AdvanceTime(365));
        }

        private void AdvanceTime(int days)
        {
            GameEngineManager.Instance.AdvanceTime(days);
        }

        public void RefreshUI(GameState state)
        {
            if (state == null) return;

            // 1. Atualizar Badge de Idade Exata (Ano: YYYY | Idade: X anos, Y meses e Z dias)
            ExactAgeResult exactAge = GameEngineManager.Instance.CalculateExactAge();
            if (ageYearBadgeText != null)
            {
                ageYearBadgeText.text = exactAge.ToString();
            }

            // 2. Atualizar Nomes e Identidade
            if (fullNameText != null)
            {
                fullNameText.text = string.IsNullOrEmpty(state.playerSurname)
                    ? state.playerName
                    : $"{state.playerName} {state.playerSurname}";
            }

            if (subTitleText != null)
            {
                subTitleText.text = $"{state.job} | Era: {state.currentEra}";
            }

            if (heritageText != null)
            {
                heritageText.text = $"🧬 {state.ethnicOrigin} · 🌍 {state.nationality}";
            }

            // 3. Atualizar Barras de Atributos
            SetFillAmount(fillHealth, state.attributes.health);
            SetFillAmount(fillIntelligence, state.attributes.intelligence);
            SetFillAmount(fillHappiness, state.attributes.happiness);
            SetFillAmount(fillAppearance, state.attributes.appearance);
            SetFillAmount(fillEnergy, state.attributes.energy);
            SetFillAmount(fillReputation, state.attributes.reputation);
            SetFillAmount(fillDiscipline, state.attributes.discipline);
        }

        private void SetFillAmount(Image img, int value)
        {
            if (img != null)
            {
                img.fillAmount = Mathf.Clamp01(value / 100.0f);
            }
        }

        private void AppendTimelineLog(string message)
        {
            if (timelineLogFeedText != null)
            {
                timelineLogFeedText.text += $"\n{message}";
            }
        }
    }
}
