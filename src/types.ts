export type EnvBindings = {
  SIGN_API_KEY?: string;
  TENCENT_SECRET_ID?: string;
  TENCENT_SECRET_KEY?: string;
  TENCENT_SOURCE?: string;
  DOCS_USERNAME?: string;
  DOCS_PASSWORD?: string;
};

export type EventContext<TEnv extends Record<string, unknown> = EnvBindings> = {
  request: Request;
  env: TEnv;
  params?: Record<string, string>;
  uuid?: string;
  clientIp?: string;
  requestId?: string;
};

export type RequestHandlerOptions = {
  now?: () => Date;
};
