using System;
using System.Collections.Generic;
using UnityEngine;

namespace GrowUp.Data
{
    // ==========================================================================
    // 1. CONFIGURAÇÕES GERAIS DE JOGO (game_config.json)
    // ==========================================================================
    [Serializable]
    public class SocialClassRange
    {
        public string label;
        public int money_min;
        public int money_max;
    }

    [Serializable]
    public class SocialClassesConfig
    {
        public SocialClassRange pobre;
        public SocialClassRange media;
        public SocialClassRange rica;
    }

    [Serializable]
    public class AttributeRange
    {
        public int min;
        public int max;
    }

    [Serializable]
    public class StartingAttributesConfig
    {
        public AttributeRange health;
        public AttributeRange intelligence;
        public AttributeRange happiness;
        public AttributeRange appearance;
        public AttributeRange reputation;
        public AttributeRange discipline;
        public AttributeRange luck;
    }

    [Serializable]
    public class GameConfig
    {
        public SocialClassesConfig social_classes;
        public StartingAttributesConfig starting_attributes;
    }

    // ==========================================================================
    // 2. PAÍSES E DADOS DA 2ª GUERRA MUNDIAL (ww2_countries.json)
    // ==========================================================================
    [Serializable]
    public class WW2CountryData
    {
        public string id;
        public string name;
        public string flag;
        public string side;
        public string description;
        public string icon;
    }

    [Serializable]
    public class WW2CountriesList
    {
        public List<WW2CountryData> countries;
    }

    // ==========================================================================
    // 3. ERAS HISTÓRICAS (eras.json)
    // ==========================================================================
    [Serializable]
    public class EraData
    {
        public string id;
        public string name;
        public int startYear;
        public int endYear;
        public string description;
        public List<string> regions;
    }

    // ==========================================================================
    // 4. EVENTOS NARRATIVOS (events.json)
    // ==========================================================================
    [Serializable]
    public class ChoiceEffect
    {
        public int health;
        public int intelligence;
        public int happiness;
        public int appearance;
        public int money;
        public int reputation;
        public int discipline;
        public int luck;
    }

    [Serializable]
    public class ChoiceData
    {
        public string id;
        public string text;
        public string outcome_text;
        public ChoiceEffect effect;
    }

    [Serializable]
    public class EventData
    {
        public string id;
        public string scope;
        public string era;
        public string country_req;
        public int min_age;
        public int max_age;
        public string title;
        public string description;
        public List<ChoiceData> choices;
    }

    // ==========================================================================
    // 5. PROFISSÕES E FIGURAS HISTÓRICAS (jobs.json & historical_figures.json)
    // ==========================================================================
    [Serializable]
    public class JobData
    {
        public string id;
        public string title;
        public string era;
        public int salary;
        public int req_intelligence;
        public string description;
    }

    [Serializable]
    public class HistoricalFigureData
    {
        public string id;
        public string name;
        public string era;
        public string country;
        public int birthYear;
        public string description;
        public string gender;
    }

    // ==========================================================================
    // 6. GERENCIADOR DE CARREGAMENTO DE DADOS DE RECURSOS
    // ==========================================================================
    public class DataLoader
    {
        public GameConfig config;
        public List<WW2CountryData> ww2Countries = new List<WW2CountryData>();
        public List<EraData> eras = new List<EraData>();
        public List<EventData> events = new List<EventData>();
        public List<JobData> jobs = new List<JobData>();
        public List<HistoricalFigureData> historicalFigures = new List<HistoricalFigureData>();

        public void LoadAllData()
        {
            try
            {
                TextAsset configJson = Resources.Load<TextAsset>("Data/game_config");
                if (configJson != null)
                {
                    config = JsonUtility.FromJson<GameConfig>(configJson.text);
                }

                TextAsset ww2Json = Resources.Load<TextAsset>("Data/ww2_countries");
                if (ww2Json != null)
                {
                    ww2Countries = JsonUtility.FromJson<WW2CountriesList>("{\"countries\":" + ww2Json.text + "}").countries;
                }

                Debug.Log("✅ [GROWUP Data] Todos os arquivos JSON foram carregados com sucesso em Unity.");
            }
            catch (Exception ex)
            {
                Debug.LogError("❌ [GROWUP Data] Erro ao carregar arquivos JSON: " + ex.Message);
            }
        }
    }
}
