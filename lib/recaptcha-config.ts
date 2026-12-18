export const recaptchaEnabled = process.env.NODE_ENV !== "development";

// Public browser identifier only. The secret stays in the server environment.
export const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY?.trim() ||
  "6Lee4EouAAAAAFmI4MDpC0T37eAlldYUPMyP4Udj";
