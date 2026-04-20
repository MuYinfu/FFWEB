import { httpAd } from '@/utils/http';
import type {
  CreateTeamMemberRequest,
  TeamMemberListResponse,
  TeamSearchForm,
  UpdateTeamMemberRequest,
} from '@/types/team';

export function getTeamMemberList(
  params: TeamSearchForm
): Promise<TeamMemberListResponse> {
  return httpAd.get<TeamMemberListResponse>('/ad/v1/team-members', {
    params,
  });
}

export function createTeamMember(
  data: CreateTeamMemberRequest
): Promise<{ ok: boolean }> {
  return httpAd.post<{ ok: boolean }>('/ad/v1/team-members', data);
}

export function updateTeamMember(
  id: number,
  data: UpdateTeamMemberRequest
): Promise<{ ok: boolean }> {
  return httpAd.put<{ ok: boolean }>(`/ad/v1/team-members/${id}`, data);
}

export function deleteTeamMember(id: number): Promise<{ ok: boolean }> {
  return httpAd.delete<{ ok: boolean }>(`/ad/v1/team-members/${id}`);
}
