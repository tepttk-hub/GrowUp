using UnityEngine;
using UnityEngine.UI;
using GrowUp.Core;

namespace GrowUp.Portrait
{
    public class PortraitManager : MonoBehaviour
    {
        [Header("UI Image Layers")]
        public Image skinLayer;
        public Image hairLayer;
        public Image eyesLayer;
        public Image mouthLayer;
        public Image clothesLayer;
        public Image headwearLayer;
        public Image pacifierLayer;
        public Image babySwaddleOverlay;

        [Header("Accessory Anchors")]
        public RectTransform headwearRect;
        public RectTransform pacifierRect;

        private Vector2 baseHeadwearPos;
        private Vector2 baseHeadwearSize;

        private void Awake()
        {
            if (headwearRect != null)
            {
                baseHeadwearPos = headwearRect.anchoredPosition;
                baseHeadwearSize = headwearRect.sizeDelta;
            }
        }

        public void UpdatePortrait(GameState state)
        {
            float headScale = AccessoryScaler.CalculateHeadScale(state.ageYears);

            // Bebê (0 Anos) -> Exibe Manta e Chupeta
            bool isBaby = state.ageYears == 0;
            if (babySwaddleOverlay != null) babySwaddleOverlay.gameObject.SetActive(isBaby);
            if (pacifierLayer != null) pacifierLayer.gameObject.SetActive(isBaby);

            // Ajuste e escala dinâmica de acessórios de cabeça
            if (headwearRect != null)
            {
                AccessoryScaler.ApplyAccessoryTransform(headwearRect, headScale, baseHeadwearPos, baseHeadwearSize);
            }
        }
    }
}
