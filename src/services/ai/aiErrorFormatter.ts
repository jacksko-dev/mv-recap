import { AppLanguage } from '../../types';

export interface FormattedAIError {
  code: string;
  statusCode?: number;
  messageEn: string;
  messageMy: string;
  isRetryable: boolean;
}

export function formatAIError(error: any, language: AppLanguage = 'my', providerName: string = 'AI'): FormattedAIError {
  const errMsg = typeof error === 'string' ? error : error?.message || error?.error?.message || '';
  const status = error?.status || error?.statusCode || error?.response?.status;

  // 1. Invalid API Key / 401 / Unauthorized
  if (status === 401 || errMsg.includes('401') || errMsg.toLowerCase().includes('api key') || errMsg.toLowerCase().includes('unauthorized') || errMsg.toLowerCase().includes('invalid authentication')) {
    return {
      code: 'UNAUTHORIZED',
      statusCode: 401,
      messageEn: `The ${providerName} API key is invalid. Please check your API key in Settings.`,
      messageMy: `${providerName} API Key မမှန်ကန်ပါ။ Settings ထဲတွင် API Key ကို ပြန်လည်စစ်ဆေးပေးပါ။`,
      isRetryable: false,
    };
  }

  // 2. Insufficient Credits / Quota Exceeded / 402 / 403
  if (status === 402 || errMsg.includes('402') || errMsg.toLowerCase().includes('insufficient') || errMsg.toLowerCase().includes('credit') || errMsg.toLowerCase().includes('quota') || errMsg.toLowerCase().includes('payment')) {
    return {
      code: 'INSUFFICIENT_CREDITS',
      statusCode: 402,
      messageEn: `${providerName} account credits are insufficient for this request. Please top up or check your account.`,
      messageMy: `${providerName} အကောင့်တွင် အသုံးပြုခွင့်ခရက်ဒစ် (Credits) မလုံလောက်တော့ပါ။ ကျေးဇူးပြု၍ ခရက်ဒစ်ထပ်ဖြည့်ပါ သို့မဟုတ် အခြား Provider ကို ပြောင်းသုံးပါ။`,
      isRetryable: false,
    };
  }

  // 3. 403 Forbidden / Access Denied
  if (status === 403 || errMsg.includes('403') || errMsg.toLowerCase().includes('forbidden') || errMsg.toLowerCase().includes('permission denied')) {
    return {
      code: 'FORBIDDEN',
      statusCode: 403,
      messageEn: `Access forbidden for ${providerName}. Please check API key permissions or region restrictions.`,
      messageMy: `${providerName} အသုံးပြုခွင့် ကန့်သတ်ထားပါသည်။ API Key ခွင့်ပြုချက် သို့မဟုတ် နိုင်ငံဒေသကန့်သတ်ချက်ကို စစ်ဆေးပါ။`,
      isRetryable: false,
    };
  }

  // 4. 429 Rate Limit / Too Many Requests
  if (status === 429 || errMsg.includes('429') || errMsg.toLowerCase().includes('rate limit') || errMsg.toLowerCase().includes('too many requests')) {
    return {
      code: 'RATE_LIMIT',
      statusCode: 429,
      messageEn: `${providerName} rate limit exceeded. Please wait a moment before trying again.`,
      messageMy: `${providerName} တောင်းဆိုမှု အကြိမ်အရေအတွက် ကျော်လွန်သွားပါသည် (Rate Limit)။ ခေတ္တစောင့်ဆိုင်းပြီးမှ ပြန်လည်ကြိုးစားပေးပါ။`,
      isRetryable: true,
    };
  }

  // 5. 404 Model Not Found / Unavailable
  if (status === 404 || errMsg.includes('404') || errMsg.toLowerCase().includes('model not found') || errMsg.toLowerCase().includes('does not exist')) {
    return {
      code: 'MODEL_NOT_FOUND',
      statusCode: 404,
      messageEn: `The selected ${providerName} model is not available. Please choose another model in Settings.`,
      messageMy: `ရွေးချယ်ထားသော ${providerName} Model ကို ရှာမတွေ့ပါ သို့မဟုတ် ရပ်ဆိုင်းထားပါသည်။ Settings ထဲတွင် အခြား Model တစ်ခုကို ရွေးပေးပါ။`,
      isRetryable: false,
    };
  }

  // 6. 408 Timeout / Network Error
  if (status === 408 || errMsg.toLowerCase().includes('timeout') || errMsg.toLowerCase().includes('network') || errMsg.toLowerCase().includes('fetch failed')) {
    return {
      code: 'TIMEOUT',
      statusCode: 408,
      messageEn: `Network request to ${providerName} timed out. Please check your internet connection.`,
      messageMy: `${providerName} နှင့် ဆက်သွယ်မှု အချိန်ကျော်လွန်သွားပါသည် (Timeout)။ အင်တာနက်လိုင်း ချိတ်ဆက်မှုကို စစ်ဆေးပေးပါ။`,
      isRetryable: true,
    };
  }

  // 7. Context limit exceeded
  if (errMsg.toLowerCase().includes('context length') || errMsg.toLowerCase().includes('maximum context') || errMsg.toLowerCase().includes('token limit')) {
    return {
      code: 'CONTEXT_LIMIT',
      statusCode: 400,
      messageEn: `The request exceeded the model's context length limit. Try selecting a model with larger context.`,
      messageMy: `ရွေးချယ်ထားသော Model ၏ စာလုံးပမာဏ ကန့်သတ်ချက် ကျော်လွန်သွားပါသည်။ Context ကြီးမားသော Model ကို ရွေးချယ်ပေးပါ။`,
      isRetryable: false,
    };
  }

  // Default / 500 Server Error
  return {
    code: 'SERVER_ERROR',
    statusCode: status || 500,
    messageEn: errMsg ? `${providerName} Error: ${errMsg}` : `Failed to process request with ${providerName}.`,
    messageMy: errMsg ? `${providerName} အမှား: ${errMsg}` : `${providerName} ဖြင့် ဆောင်ရွက်ရာတွင် အမှားတစ်ခု ဖြစ်ပေါ်ခဲ့ပါသည်။`,
    isRetryable: true,
  };
}
