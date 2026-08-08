Shader "GROWUP/EraTransition"
{
    Properties
    {
        _MainTex ("Texture", 2D) = "white" {}
        _EraTone ("Era Color Tone", Color) = (0.9, 0.8, 0.7, 1)
        _SepiaWeight ("Sepia Weight", Range(0, 1)) = 0.3
    }
    SubShader
    {
        Pass
        {
            CGPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #include "UnityCG.cginc"

            struct appdata { float4 vertex : POSITION; float2 uv : TEXCOORD0; };
            struct v2f { float2 uv : TEXCOORD0; float4 pos : SV_POSITION; };

            sampler2D _MainTex;
            float4 _EraTone;
            float _SepiaWeight;

            v2f vert (appdata v)
            {
                v2f o;
                o.pos = UnityObjectToClipPos(v.vertex);
                o.uv = v.uv;
                return o;
            }

            fixed4 frag (v2f i) : SV_Target
            {
                fixed4 color = tex2D(_MainTex, i.uv);
                float gray = dot(color.rgb, float3(0.299, 0.587, 0.114));
                float3 sepia = float3(gray * 1.2, gray * 0.9, gray * 0.6);
                float3 finalColor = lerp(color.rgb, sepia * _EraTone.rgb, _SepiaWeight);
                return fixed4(finalColor, color.a);
            }
            ENDCG
        }
    }
}
