import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeCompatibility(data: {
  person1: { photos: string[]; birthDate: string; musicLinks: string[] };
  person2: { photos: string[]; birthDate: string; musicLinks: string[] };
}) {
  const model = ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        parts: [
          {
            text: `Ты — экспертное приложение "AiloveU", продвинутый AI-ассистент для анализа совместимости пар.
            
            Твоя задача: проанализировать данные двух людей и выдать стильный, аналитический и вдохновляющий отчет.
            
            ДАННЫЕ:
            Человек 1:
            - Дата рождения: ${data.person1.birthDate}
            - Музыкальные ссылки: ${data.person1.musicLinks.join(", ")}
            - Фотографии: ${data.person1.photos.length} шт. (приложены к запросу)
            
            Человек 2:
            - Дата рождения: ${data.person2.birthDate}
            - Музыкальные ссылки: ${data.person2.musicLinks.join(", ")}
            - Фотографии: ${data.person2.photos.length} шт. (приложены к запросу)
            
            ПРАВИЛА АНАЛИЗА:
            1. ВИЗУАЛЬНОЕ СХОДСТВО (AI Vision): Сравни геометрию лиц на фото. Анализируй посадку глаз, форму носа, скул. Выдай % и краткое описание.
            2. НУМЕРОЛОГИЧЕСКИЙ МЭТЧ: На основе дат рождения сделай расчет. Определи % и краткий вывод.
            3. МУЗЫКАЛЬНЫЙ РЕЗОНАНС: Проанализируй ссылки. Сравни вкусы. Выдай % и описание.
            
            ВЫДАЙ ОТВЕТ В ФОРМАТЕ JSON:
            {
              "totalPercentage": число (итоговый суммарный процент),
              "report": "полный отчет в формате Markdown"
            }

            ФОРМАТ ОТЧЕТА (Markdown):
            # 💖 Результат совместимости AiloveU
            
            [Блок 1: Визуальная геометрия]
            🧬 Сходство по лицам: [XX]% 
            "Описание мэтча..."
            
            [Блок 2: Нумерология]
            🔢 Энергетический союз: [XX]% 
            "Описание..."
            
            [Блок 3: Музыкальная волна]
            🎵 Аудио-резонанс: [XX]% 
            "Описание..."
            
            ---
            🏆 ИТОГОВЫЙ СУММАРНЫЙ ПРОЦЕНТ: [Среднее]%
            "Финальный вердикт..."
            `,
          },
          ...data.person1.photos.map((p) => ({
            inlineData: { data: p.split(",")[1], mimeType: "image/jpeg" },
          })),
          ...data.person2.photos.map((p) => ({
            inlineData: { data: p.split(",")[1], mimeType: "image/jpeg" },
          })),
        ],
      },
    ],
    config: {
      responseMimeType: "application/json"
    }
  });

  const response = await model;
  return JSON.parse(response.text);
}

export async function generateImage(prompt: string, aspectRatio: "1:1" | "16:9" = "1:1") {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-image-preview",
    contents: {
      parts: [
        {
          text: prompt,
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: aspectRatio,
        imageSize: "1K",
      },
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return null;
}

export async function generateUpgradsContent(text: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Ты — интеллектуальное ядро контент-платформы UPgrADS. Твоя задача — проанализировать исходный текст автора и создать рекламные дополнения.

    ИСХОДНЫЙ ТЕКСТ: ${text}

    ТРЕБОВАНИЯ:
    1. РЕКЛАМНАЯ ВСТАВКА: Напиши ОЧЕНЬ короткую (1 предложение) рекламную фразу про солнцезащитный крем, которая органично дополняет тему текста автора.
    2. ТИЗЕР-КРЮЧОК: Создай выжимку из текста (1-2 предложения), которая интригует и заставляет кликнуть.

    ВЫДАЙ ОТВЕТ В ФОРМАТЕ JSON:
    {
      "adText": "короткая рекламная фраза",
      "hook": "интригующая выжимка (1-2 предложения)"
    }`,
    config: {
      responseMimeType: "application/json"
    }
  });

  const result = JSON.parse(response.text);
  return {
    ...result,
    fullPost: text // Preserve original text exactly
  };
}
