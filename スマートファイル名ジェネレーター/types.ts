
export enum Separator {
  HYPHEN = '-',
  UNDERSCORE = '_',
  PERIOD = '.',
}

export interface FilenameOptions {
  useDate: boolean;
  useProject: boolean;
  useVersion: boolean;
}
