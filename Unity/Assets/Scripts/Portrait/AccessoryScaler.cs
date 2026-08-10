using UnityEngine;

namespace GrowUp.Portrait
{
    public static class AccessoryScaler
    {
        /// <summary>
        /// Calcula a escala dinâmica do crânio com base na idade.
        /// Bebê (0 anos) = 0.50f, Criança (1-4 anos) = 0.65f - 0.85f, Adulto (15+) = 1.00f.
        /// </summary>
        public static float CalculateHeadScale(int ageYears)
        {
            if (ageYears <= 0) return 0.50f;
            if (ageYears == 1) return 0.65f;
            if (ageYears == 2) return 0.75f;
            if (ageYears == 3) return 0.85f;
            if (ageYears == 4) return 0.90f;
            if (ageYears < 15) return 0.95f;
            return 1.00f;
        }

        /// <summary>
        /// Aplica a escala e ancora acessórios (capacetes, coroas, chupetas, cartolas) 
        /// perfeitamente no crânio do personagem sem flutuar.
        /// </summary>
        public static void ApplyAccessoryTransform(RectTransform accessoryRect, float headScale, Vector2 basePosition, Vector2 baseSize)
        {
            if (accessoryRect == null) return;

            // Ajuste de tamanho proporcional ao headScale
            accessoryRect.sizeDelta = new Vector2(baseSize.x * headScale, baseSize.y * headScale);

            // Ancoragem vertical do crânio (scalpTopY offset)
            float yOffset = (1.0f - headScale) * 40.0f;
            accessoryRect.anchoredPosition = new Vector2(basePosition.x, basePosition.y - yOffset);
        }
    }
}
