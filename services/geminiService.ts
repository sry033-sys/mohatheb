import { GoogleGenAI, Type, Schema } from "@google/genai";

const apiKey = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey });

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    cleaned_hadiths: {
      type: Type.ARRAY,
      items: {
        type: Type.STRING,
        description: "The cleaned hadith text with HTML formatting.",
      },
    },
  },
  required: ["cleaned_hadiths"],
};

export const cleanHadithText = async (inputText: string): Promise<string[]> => {
  if (!inputText.trim()) return [];

  try {
    const model = "gemini-2.5-flash";
    
    const systemInstruction = `
      أنت خبير في علوم الحديث والتحرير النصي.
      مهمتك هي معالجة نصوص الأحاديث المدخلة، وتهذيبها، ودمج المتشابه، وتنسيقها بألوان محددة.

      اتبع الخطوات التالية بدقة:

      1. **التهذيب (Cleaning):**
         - حذف سلسلة الرواة (الإسناد) الطويلة.
         - الإبقاء على اسم المصدر/الكتاب والرقم كما هو في النص الأصلي (مثال: الترمذي [402]).
         - **تنبيه هام:** لا تكتب كلمة "المصدر" أو "رقم" أو أي كلمة تعريفية أخرى في بداية السطر. ابدأ باسم الكتاب مباشرة (مثال: "الترمذي [402]" مباشرة).
         - الإبقاء على الراوي الأعلى (الصحابي أو التابعي) بصيغة "عن فلان".
         - الإبقاء على متن الحديث (نص الحديث).
         - الإبقاء على حكم الحديث إن وجد في آخره.

      2. **الدمج (Merging):**
         - قم بتجميع الأحاديث التي تشترك في **نفس الراوي الأعلى** و**نفس المتن (المعنى)**.
         - عند الدمج، احذف المتون المكررة واكتب المصادر متتالية مفصولة بـ " - ".
         - الصيغة للمدمج: "اسم_الكتاب1 [رقم1] - اسم_الكتاب2 [رقم2] عن [الراوي الأعلى]...".

      3. **التنسيق (Formatting):**
         - يجب أن تكون المخرجات بصيغة HTML (استخدم وسوم <span> فقط).
         - **الراوي الأعلى**: يجب أن يكون باللون الأحمر. ضعه داخل وسم: <span class="text-red-600">
         - **المتن (نص الحديث)**: يجب أن يكون باللون الأسود العريض. ضعه داخل وسم: <span class="font-bold text-black">
         - **نهاية السطر**: يجب أن ينتهي كل حديث بنقطة ".".

      أمثلة توضيحية:

      **مثال 1 (تهذيب وتنسيق):**
      المدخل: "الترمذي [402] حدثنا أحمد بن منيع... عن أبي مالك الأشجعي قال: قلت لأبي..."
      المخرج: 
      "الترمذي [402] عن <span class="text-red-600">أبي مالك الأشجعي</span> قال: <span class="font-bold text-black">قلت لأبي يا أبة...</span>."

      **مثال 2 (دمج وتنسيق):**
      المدخل: مجموعة روايات لابن أبي شيبة والطبري والطبراني عن إبراهيم بنفس المتن.
      المخرج:
      "ابن أبي شيبة [7041] - الطبري [2712] - الطبراني [9431] عن <span class="text-red-600">إبراهيم</span> قال <span class="font-bold text-black">كان عبد الله لا يقنت في صلاة الصبح</span>."

      قم بمعالجة النص المدخل وأعد قائمة بالنصوص المهذبة والمنسقة.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: inputText,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.3,
      },
    });

    const jsonText = response.text;
    if (!jsonText) {
      throw new Error("No response from AI");
    }

    const parsed = JSON.parse(jsonText);
    return parsed.cleaned_hadiths || [];

  } catch (error) {
    console.error("Error processing hadith:", error);
    throw new Error("حدث خطأ أثناء معالجة النص. يرجى المحاولة مرة أخرى.");
  }
};