// Resultados de los normalizadores. Cada uno devuelve el valor canónico más
// las "señales de calidad" del dato. Ninguno decide aceptar o rechazar: esa
// política depende del contexto (API vs ingesta) y vive en el service.

export interface NameResult {
  /** Title Case si es un nombre; el valor recortado tal cual si no lo es. */
  value: string;
  /** false si parece email/RUT/fecha o tiene menos de 2 letras. */
  isValidName: boolean;
}

export interface EmailResult {
  /** Email normalizado (minúsculas, typo corregido); null si vacío o inválido. */
  value: string | null;
  /** true si tiene estructura válida de email tras normalizar. */
  isValid: boolean;
  /** true si se corrigió un typo de dominio conocido (gmail.con -> gmail.com). */
  autocorrected: boolean;
  /** true si el dominio es de prueba (empresa.test). */
  isTest: boolean;
  /** true si venía un valor no vacío que resultó estructuralmente inválido. */
  wasProvided: boolean;
}

export interface PhoneResult {
  /** Teléfono en E.164 (+569XXXXXXXX para CL); null si vacío o irrecuperable. */
  value: string | null;
  /** true si se pudo normalizar a un teléfono plausible. */
  isValid: boolean;
  /** true si es un número válido pero de país distinto a Chile. */
  isForeign: boolean;
  /** true si venía un valor no vacío que resultó basura. */
  wasProvided: boolean;
}

export interface RutResult {
  /** RUT canónico XXXXXXXX-DV; null si vacío o con formato inválido. */
  value: string | null;
  /** true si matchea la forma de un RUT. */
  formatValid: boolean;
  /** Dígito verificador correcto; null si no hay RUT o el formato es inválido. */
  checkDigitValid: boolean | null;
  /** true si venía un valor no vacío. */
  wasProvided: boolean;
}

/** Campos crudos de un cliente, tal como llegan del CSV o de la API. */
export interface RawCustomer {
  name: string;
  email?: string | null;
  phone?: string | null;
  dni?: string | null;
}

/** Flags de calidad que se persisten en el modelo Customer. */
export interface QualityFlags {
  dniValid: boolean | null;
  needsReview: boolean;
  isTest: boolean;
  foreignPhone: boolean;
  emailAutocorrected: boolean;
}

/** Señales de qué campos resultaron inválidos, para que la política decida. */
export interface NormalizationIssues {
  invalidName: boolean;
  invalidEmail: boolean;
  invalidPhone: boolean;
  invalidRut: boolean;
  noIdentity: boolean;
}

/** Cliente normalizado + flags + diagnóstico, sin política de aceptación. */
export interface NormalizedCustomer {
  name: string;
  email: string | null;
  phone: string | null;
  dni: string | null;
  identityKey: string | null;
  flags: QualityFlags;
  issues: NormalizationIssues;
}
