export type Lang = 'en' | 'ru'

export type Localized = { en: string; ru: string }

export type MatchResult = 'win' | 'draw' | 'loss' | 'dnf_loss' | 'dnf_win'

export interface PlayerStats {
  gamertag: string
  name: Localized
  games: number
  dnf_games: number
  recovered_games: number
  override_games: number
  goals: number
  assists: number
  avg_rating: number | null
  passes_made: number
  pass_attempts: number
  pass_pct: number | null
  shots: number
  shot_conversion_pct: number | null
  tackles_made: number
  tackle_attempts: number
  tackle_pct: number | null
  red_cards: number
  motm: number
}

export interface MatchPlayer {
  gamertag: string
  source: string
  secondsPlayed: number
  rating: number | null
  userResult?: string
  goals: number
  assists: number
  shots: number
  passesmade: number
  passattempts: number
  tacklesmade: number
  tackleattempts: number
  mom: number
  redcards: number
}

export interface MatchEvent {
  kind: string
  player: string | null
  en: string
  ru: string
  value?: unknown
}

export interface Match {
  matchId: string
  date: string
  type: string
  opponent: string
  result: MatchResult
  ea_score: [number, number]
  actual_score: [number, number] | null
  actual_score_source: string | null
  quit_reason: string | null
  played_at?: string
  events?: MatchEvent[]
  players: MatchPlayer[]
}

export interface LatestMatch {
  matchId: string
  timestamp: string
  opponent: string
  score: string
}

export interface Reaction {
  matchId: string
  en: string
  ru: string
  written_at: string
  card?: string
}

export type ReactionsFile = Record<string, Reaction>

export interface ArchiveTotals {
  matches: number
  wins: number
  draws: number
  losses: number
  dnf_losses: number
  dnf_wins: number
  goals_for_completed: number
  goals_against_completed: number
  dnf_actual_goals_for: number
  dnf_actual_goals_against: number
  our_dnf_actual_goals_for?: number
  our_dnf_actual_goals_against?: number
  opp_dnf_actual_goals_for?: number
  opp_dnf_actual_goals_against?: number
}

export interface FormItem {
  matchId: string
  date: string
  type: string
  opponent: string
  kind: MatchResult
  score: string
  actual_score: string | null
}

export interface RageLeave {
  gamertag: string
  name: Localized
  secondsPlayed: number
  minute: number
  userResult: string
}

export interface RageMatch {
  matchId: string
  date: string
  opponent: string
  ea_score: [number, number]
  actual_score: [number, number] | null
  end_minute: number
  first_leavers: string[]
  first_leaver_names: Localized[]
  all_left_together: boolean
  first_leaver_minute: number | null
  not_played: string[]
  leave_order: RageLeave[]
}

export interface RagePlayer {
  gamertag: string
  name: Localized
  dnf_matches: number
  left_first?: number
  did_not_play?: number
}

export interface OpponentMatch {
  matchId: string
  date: string
  opponent: string
  result: MatchResult
  score: string
  actual_score: string | null
  our_skill_rating: number
  /** Null until the rating snapshot for a fresh match arrives. */
  opponent_skill_rating: number | null
  rating_gap: number | null
  band: 'stronger' | 'similar' | 'weaker'
  approximate: boolean
}

export interface BandStats {
  matches: number
  wins: number
  draws: number
  losses: number
  our_dnf_quits: number
  opponent_dnf_quits: number
  points_per_match: number
  share_pct: number
  goals_for_completed: number
  goals_against_completed: number
}

export interface PerOpponent {
  opponent_id: string
  opponent: string
  opponent_skill_rating: number
  our_skill_rating: number
  rating_gap: number
  band: string
  best_division: string | null
  record: {
    matches: number
    wins: number
    draws: number
    losses: number
    our_dnf_quits: number
    opponent_dnf_quits: number
    points: number
  }
}

export interface Storyline {
  kind: string
  en: string
  ru: string
  priority?: number
}

export interface Streak {
  label: string
  current: number
  longest: number
  since: { date: string; opponent: string; score: string } | null
}

export interface AwardHolder {
  gamertag: string
  name: Localized
  score: number
  detail: string
}

export interface Award {
  title: Localized
  formula: string
  holders: AwardHolder[]
  table: { gamertag: string; name: Localized; score: number }[]
}

export interface PowerRow {
  rank: number
  gamertag: string
  name: Localized
  score: number
  games: number
  goals: number
  assists: number
  avg_rating: number
  red_cards: number
  left_first: number
  prev_rank: number | null
  movement: number | null
}

export interface RecordItem {
  value: number
  date?: string
  opponent?: string
  score?: string
  name?: Localized
  approximate?: boolean
  matchId?: string
}

export interface Participation {
  matchId: string
  gamertag: string
  name: Localized
  status: string
  secondsPlayed: number
  gameTime: number
  match_clock_end: number
  left_minute: number | null
}

export interface Highlight {
  matchId: string
  scorers: { name: Localized; goals: number; source: string }[]
  motm: Localized[]
  left_early: { name: Localized; minute: number }[]
  recovered_players: { name: Localized; passes: string; rating: number }[]
  top_performer: { name: Localized; rating: number; goals: number; assists: number } | null
}

export interface PlayerStreaks {
  gamertag: string
  scoring_streak: number
  goal_involvement_streak: number
  goal_drought: number
  clean_discipline_streak: number
  first_to_leave_streak: number
}

export interface Report {
  generated_at: string
  data_as_of?: string
  latest_match?: LatestMatch
  match_count?: number
  club_id: string
  archive: ArchiveTotals
  full_match_seconds: number
  season: {
    last_10_any: ArchiveTotals
    last_10_completed_form: string
    by_type: {
      league?: {
        last_10_sequence: MatchResult[]
      }
    }
  }
  players_all: PlayerStats[]
  players_completed: PlayerStats[]
  rage_quits: {
    dnf_losses: number
    points_thrown_away: number
    dnf_wins_opponent_quit: number
    bought_ref_index: number
    matches: RageMatch[]
    per_player: RagePlayer[]
  }
  opponents: {
    threshold: number
    threshold_note: string
    our_skill_rating_latest: number
    our_snapshot_latest_at: string
    approximate_matches: number
    division_note: string
    distribution: {
      matches_rated: number
      opponent_rating_median: number
      opponent_rating_mean: number
      opponent_rated_higher: number
      gap_median: number
    }
    bands: Record<'stronger' | 'similar' | 'weaker', BandStats>
    rage_quit_clustering: {
      quit_rate_vs_stronger_pct: number
      quit_rate_vs_similar_or_weaker_pct: number
      verdict: string
      sample_matches: number
      sample_quits: number
    }
    per_opponent: PerOpponent[]
    matches: OpponentMatch[]
  }
  participation: Participation[]
  narrative: {
    storylines: Storyline[]
    team_streaks: Record<string, Streak>
    momentum: {
      label: string
      trend: string
      last: {
        form: string
        ppg: number
        points: number
        our_dnf: number
        goals_for_real: number
        goals_against_real: number
        matches?: number
        wins?: number
        draws?: number
        losses?: number
        list?: FormItem[]
      }
      previous: { form: string; ppg: number; points?: number; matches?: number }
      rule: string
    }
    records: Record<string, RecordItem>
    awards: Record<string, Award>
    power_rankings: {
      formula: string
      current: { week: string; matches: number; table: PowerRow[] }
      previous: { week: string; table: PowerRow[] }
    }
    sessions: {
      session: string
      start: string
      end: string
      matches: number
      form: string
      wins: number
      draws: number
      losses: number
      our_dnf: number
      opp_dnf: number
      goals_for_real: number
      goals_against_real: number
      points?: number
      match_ids?: string[]
      top_scorers?: { gamertag: string; name: Localized; goals: number }[]
      red_cards?: { gamertag: string; name: Localized; red_cards: number }[]
      first_to_leave?: { gamertag: string; name: Localized; count: number }[]
    }[]
    player_streaks?: PlayerStreaks[]
  }
  highlights: Highlight[]
  matches: Match[]
}

export interface Gag {
  id: string
  subject: string
  tags?: string[]
  text: string
  text_ru: string
}

export interface JokesFile {
  subjects: Record<string, { gamertag: string | null; aliases: string[] }>
  gags: Gag[]
}

export interface ClubPageAwards {
  ballonDRat?: { winner: string; detail: string }
  rageQuitterOfYear?: { winner: string; detail: string }
  rankingWeek?: { week: string; matches: number; from?: string; to?: string; previousWeek?: string }
  powerRankings?: {
    name: string
    note?: string
    rank: number
    score: number
    games?: number
    goals?: number
    assists?: number
    avgRating?: number
    previousRank?: number
    movement?: string
  }[]
}

export interface ClubData {
  report: Report
  jokes: JokesFile
  awards: ClubPageAwards | null
  reactions: ReactionsFile
  reports?: { en: string; ru: string }
  source: 'remote' | 'bundled'
}
