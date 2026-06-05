import apiClient from './client';
import type { ICandidateProfile } from '../types/profile';

export const getMyProfile = () =>
  apiClient.get<ICandidateProfile>('/profiles/me');

export const upsertProfile = (data: Partial<ICandidateProfile>) =>
  apiClient.post<ICandidateProfile>('/profiles', data);
