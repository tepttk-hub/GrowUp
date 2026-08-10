using UnityEngine;
using UnityEngine.UI;
using GrowUp.Core;

namespace GrowUp.UI
{
    public class WW2ModalUI : MonoBehaviour
    {
        public GameObject modalPanel;
        public Button[] countryButtons; // 8 botões para EUA, Alemanha, URSS, China, Reino Unido, Brasil, Japão, Itália

        private readonly string[] allowedCountryIds = { "usa", "germany", "ussr", "china", "uk", "brazil", "japan", "italy" };

        private void Start()
        {
            SetupCountryButtons();
        }

        public void OpenModal()
        {
            if (modalPanel != null) modalPanel.SetActive(true);
        }

        public void CloseModal()
        {
            if (modalPanel != null) modalPanel.SetActive(false);
        }

        private void SetupCountryButtons()
        {
            for (int i = 0; i < countryButtons.Length && i < allowedCountryIds.Length; i++)
            {
                string countryId = allowedCountryIds[i];
                if (countryButtons[i] != null)
                {
                    countryButtons[i].onClick.RemoveAllListeners();
                    countryButtons[i].onClick.AddListener(() => OnSelectCountry(countryId));
                }
            }
        }

        private void OnSelectCountry(string countryId)
        {
            Debug.Log($"💥 [WW2 Modal] País selecionado: {countryId}");
            GameEngineManager.Instance.StartWW2Life(countryId);
            CloseModal();
        }
    }
}
