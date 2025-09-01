export interface DatabaseConfig {
  uri: string;
}

export interface JwtConfig {
  secret: string;
  expiresIn: string;
}

export interface EmailConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  from: string;
}

export interface AppInfo {
  env: string;
  frontendUrl: string;
}

export interface MagicLinkConfig {
  secret: string;
  expiresIn: string;
}

export interface AppConfig {
  port: number;
  database: DatabaseConfig;
  jwt: JwtConfig;
  email: EmailConfig;
  app: AppInfo;
  magicLink: MagicLinkConfig;
}
