// Настройки, которые нужны браузеру (EmailJS и Zoom по умолчанию). Раньше они
// вшивались в сборку через NEXT_PUBLIC_*, теперь приходят с сервера при запуске —
// один образ работает и на стейдже, и на проде с разными значениями.
export type PublicConfig = {
  zoomLink: string;
  emailjs: {
    serviceId: string;
    publicKey: string;
    candidateTemplateId: string;
    interviewerTemplateId: string;
  };
};

export const EMPTY_PUBLIC_CONFIG: PublicConfig = {
  zoomLink: "",
  emailjs: { serviceId: "", publicKey: "", candidateTemplateId: "", interviewerTemplateId: "" },
};

let pending: Promise<PublicConfig> | null = null;

export function loadPublicConfig(): Promise<PublicConfig> {
  if (!pending) {
    pending = fetch("/api/public-config")
      .then((res) => {
        if (!res.ok) throw new Error(`public-config ${res.status}`);
        return res.json() as Promise<PublicConfig>;
      })
      .catch(() => {
        // Не кэшируем неудачу: следующий вызов попробует ещё раз.
        pending = null;
        return EMPTY_PUBLIC_CONFIG;
      });
  }
  return pending;
}
