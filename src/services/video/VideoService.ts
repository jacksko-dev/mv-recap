import { SceneClip, TextRegion, AppLanguage } from '../../types';

export class VideoService {
  /**
   * Generates heuristic scenes when video is uploaded or analyzed without heavy API usage
   */
  public static generateHeuristicScenes(title: string, duration: number, language: AppLanguage): SceneClip[] {
    const count = Math.max(3, Math.min(8, Math.round(duration / 30) || 5));
    const step = duration / count;
    const scenes: SceneClip[] = [];

    const types: Array<'intro' | 'character' | 'conflict' | 'turning_point' | 'climax' | 'ending'> = [
      'intro',
      'character',
      'conflict',
      'turning_point',
      'climax',
      'ending',
    ];

    const titlesMy = [
      'နိဒါန်းနှင့် အစပျိုး အခြေအနေ (Introduction & Setup)',
      'ဇာတ်ကောင်နှင့် လျှို့ဝှက်ချက် ရှာဖွေတွေ့ရှိမှု (The Discovery)',
      'အဓိက ပဋိပက္ခနှင့် အန္တရာယ်ကြီးမားလာခြင်း (Escalating Conflict)',
      'အလှည့်အပြောင်းနှင့် မျှော်လင့်မထားသော အဖြစ်အပျက် (Plot Twist)',
      'အထွတ်အထိပ် တိုက်ပွဲနှင့် အဖြေရှာတွေ့ခြင်း (Climax & Resolution)',
    ];

    const titlesEn = [
      'Introduction & World Setup',
      'Character Discovery & Mystery',
      'Escalating Stakes & Tension',
      'Unexpected Plot Twist',
      'Climax & The Final Resolution',
    ];

    const narrationsMy = [
      `ဇာတ်လမ်းရဲ့ အစမှာတော့ ${title || 'ရုပ်ရှင်ဇာတ်ကား'} ရဲ့ အဓိကနောက်ခံ အခြေအနေနဲ့ အဓိကဇာတ်ကောင်ရဲ့ နေ့စဉ်ဘဝကို စတင်မိတ်ဆက်ပေးထားပါတယ်။`,
      `ဒီအချိန်မှာတော့ မထင်မှတ်ထားတဲ့ သဲလွန်စတစ်ခုကို ဇာတ်ကောင်က စတင်တွေ့ရှိခဲ့ပြီး သူ့ရဲ့ဘဝဟာ အန္တရာယ်များတဲ့ လမ်းကြောင်းပေါ်ကို ရောက်ရှိသွားပါတော့တယ်။`,
      `အခြေအနေတွေက ပိုမိုတင်းမာလာပြီး ရန်သူတွေရဲ့ ပိတ်ဆို့တိုက်ခိုက်မှုကို ရင်ဆိုင်ရချိန်မှာ သူ့ရှေ့မှာ ရွေးချယ်စရာ လမ်းနှစ်ခုသာ ကျန်ရှိပါတော့တယ်။`,
      `မမျှော်လင့်ထားတဲ့ အလှည့်အပြောင်းတစ်ခု ဖြစ်ပေါ်လာပြီး မဟာမိတ်တွေရဲ့ အကူအညီနဲ့အတူ အမှန်တရားရဲ့ အရိပ်အယောင်ကို စတင်မြင်တွေ့လာရပါတယ်။`,
      `နောက်ဆုံး အထွတ်အထိပ် အချိန်မှာတော့ သတ္တိနဲ့ ဉာဏ်ပညာကို အသုံးပြုကာ အခက်အခဲအားလုံးကို အောင်မြင်စွာ ကျော်လွှားနိုင်ခဲ့ပါတယ်။`,
    ];

    const narrationsEn = [
      `The story opens in the gripping world of ${title || 'the film'}, establishing the key characters and the impending mystery.`,
      `At this turning point, an unexpected discovery pushes our protagonist onto a dangerous journey of survival.`,
      `Tensions escalate rapidly as hidden adversaries reveal themselves, making the stakes higher than ever before.`,
      `A shocking revelation flips the narrative upside down, questioning loyalties and uncovering hidden truths.`,
      `In a pulse-pounding finale, every storyline converges for a satisfying, transformative conclusion.`,
    ];

    for (let i = 0; i < count; i++) {
      const idx = i % titlesMy.length;
      scenes.push({
        id: `sc-gen-${i + 1}-${Date.now()}`,
        sceneNumber: i + 1,
        titleMy: `အခန်း ${i + 1} - ${titlesMy[idx]}`,
        titleEn: `Scene ${i + 1} - ${titlesEn[idx]}`,
        type: types[i % types.length],
        startTime: Math.round(i * step * 10) / 10,
        endTime: Math.round((i + 1) * step * 10) / 10,
        duration: Math.round(step * 10) / 10,
        narrationMy: narrationsMy[idx],
        narrationEn: narrationsEn[idx],
        cropAspect: '16:9',
        zoomLevel: 1.0,
        panX: 0,
        panY: 0,
        colorGrade: i % 2 === 0 ? 'teal_orange' : 'cinematic',
        transition: i === 0 ? 'none' : 'dissolve',
        textRegions: [
          {
            id: `tr-auto-${i + 1}`,
            label: 'Detected Subtitle Area',
            type: 'subtitle',
            box: [83, 12, 96, 88],
            mode: 'blur',
            blurStrength: 12,
          }
        ]
      });
    }

    return scenes;
  }

  /**
   * Helper to detect subtitle bounding box based on typical foreign hardcoded positions
   */
  public static getDefaultSubtitleRegion(index: number): TextRegion {
    return {
      id: `tr-sub-${index}-${Date.now()}`,
      label: `Bottom Subtitle Mask ${index}`,
      type: 'subtitle',
      box: [82, 10, 96, 90], // bottom 14% of screen
      mode: 'blur',
      blurStrength: 14,
    };
  }
}
