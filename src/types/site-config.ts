/**
 * Site configuration type definitions.
 * Matches the shape of site.config.json at project root.
 */

export interface ISiteConfigTheme {
  readonly primaryColor: string;
  readonly accentColor: string;
}

export interface ISiteConfigContact {
  readonly email: string;
  readonly phone: string;
}

export interface ISiteConfigSocials {
  readonly twitter: string;
  readonly instagram: string;
  readonly facebook: string;
  readonly tiktok: string;
}

export interface ISiteConfigFeatures {
  readonly reviewsEnabled: boolean;
}

export interface ISiteConfig {
  readonly name: string;
  readonly description: string;
  readonly logo: string;
  readonly favicon: string;
  readonly currency: string;
  readonly locale: string;
  readonly theme: ISiteConfigTheme;
  readonly contact: ISiteConfigContact;
  readonly socials: ISiteConfigSocials;
  readonly features: ISiteConfigFeatures;
}
