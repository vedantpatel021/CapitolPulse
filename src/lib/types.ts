export type Pagination = { count: number; next?: string; prev?: string };

export type LatestAction = { actionDate: string; text: string; actionTime?: string };

export type BillListItem = {
  congress: number;
  type: string;
  number: string;
  title: string;
  originChamber?: string;
  originChamberCode?: string;
  introducedDate?: string;
  updateDate?: string;
  updateDateIncludingText?: string;
  latestAction?: LatestAction;
  url?: string;
};

export type BillsResponse = {
  bills: BillListItem[];
  pagination?: Pagination;
};

export type Sponsor = {
  bioguideId: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  party?: string;
  state?: string;
  district?: number;
  url?: string;
};

export type BillDetail = {
  bill: BillListItem & {
    sponsors?: Sponsor[];
    cosponsors?: { count: number; url?: string };
    committees?: { count: number; url?: string };
    actions?: { count: number; url?: string };
    summaries?: { count: number; url?: string };
    textVersions?: { count: number; url?: string };
    policyArea?: { name: string };
    constitutionalAuthorityStatementText?: string;
  };
};

export type BillAction = {
  actionDate: string;
  text: string;
  type?: string | { name?: string; type?: string };
  actionCode?: string;
  sourceSystem?: { name?: string };
};
export type ActionsResponse = { actions: BillAction[]; pagination?: Pagination };

export type CosponsorItem = {
  bioguideId: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  party?: string;
  state?: string;
  district?: number;
  sponsorshipDate?: string;
  url?: string;
};
export type CosponsorsResponse = {
  cosponsors: CosponsorItem[];
  pagination?: Pagination;
};

export type SummaryItem = {
  actionDate?: string;
  actionDesc?: string;
  updateDate?: string;
  versionCode?: string;
  text?: string;
};
export type SummariesResponse = {
  summaries: SummaryItem[];
  pagination?: Pagination;
};

export type MemberListItem = {
  bioguideId: string;
  name?: string;
  partyName?: string;
  state?: string;
  district?: number | null;
  url?: string;
  depiction?: { imageUrl?: string; attribution?: string };
  terms?: { item?: { chamber?: string; startYear?: number; endYear?: number }[] };
};
export type MembersResponse = {
  members: MemberListItem[];
  pagination?: Pagination;
};

export type MemberDetail = {
  member: MemberListItem & {
    firstName?: string;
    lastName?: string;
    directOrderName?: string;
    invertedOrderName?: string;
    honorificName?: string;
    birthYear?: string;
    officialWebsiteUrl?: string;
    addressInformation?: {
      officeAddress?: string;
      city?: string;
      district?: string;
      zipCode?: string;
      phoneNumber?: string;
    };
    partyHistory?: { partyName?: string; startYear?: number }[];
    sponsoredLegislation?: { count?: number; url?: string };
    cosponsoredLegislation?: { count?: number; url?: string };
  };
};

export type RollCallVote = {
  congress: number;
  sessionNumber: number;
  rollCallNumber: number;
  identifier?: number;
  legislationType?: string;
  legislationNumber?: string;
  legislationUrl?: string;
  result?: string;
  voteType?: string;
  voteQuestion?: string;
  startDate?: string;
  updateDate?: string;
  url?: string;
  sourceDataURL?: string;
};
export type VotesResponse = {
  houseRollCallVotes: RollCallVote[];
  pagination?: Pagination;
};

export type VotePartyTotal = {
  party?: string | { name?: string; type?: string };
  voteParty?: string;
  yeaTotal?: number;
  nayTotal?: number;
  presentTotal?: number;
  notVotingTotal?: number;
};

export type VoteDetail = {
  houseRollCallVote: RollCallVote & {
    votePartyTotal?: VotePartyTotal[];
  };
};

export type MemberVote = {
  bioguideID?: string;
  bioguideId?: string;
  firstName?: string;
  lastName?: string;
  voteCast?: string;
  voteParty?: string;
  voteState?: string;
};
export type VoteMembersResponse = {
  results?: { members?: MemberVote[] };
  houseRollCallVoteMemberVotes?: { results?: MemberVote[]; voteMembers?: MemberVote[] };
};
