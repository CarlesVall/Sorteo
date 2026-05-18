import type { Entry } from './entries';

export type TeamSizeMode = 'number-of-teams' | 'custom-team-sizes';

export type TeamConfig = {
  mode: TeamSizeMode;
  teamCount: number;
  customTeamSizes: number[];
  allowUnassigned: boolean;
};

export type Team = {
  id: string;
  name: string;
  members: Entry[];
};

export type TeamGenerationResult = {
  teams: Team[];
  unassigned: Entry[];
  createdAt: string;
  config: TeamConfig;
};
