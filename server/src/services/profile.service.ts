import { CandidateProfile, ICandidateProfile } from '../models/CandidateProfile';
import { UpsertProfileInput } from '../validators/profile.validator';

export async function upsertProfile(
  userId: string,
  data: UpsertProfileInput
): Promise<ICandidateProfile> {
  const profile = await CandidateProfile.findOneAndUpdate(
    { userId },
    { ...data, userId },
    { upsert: true, returnDocument: 'after', runValidators: true }
  );
  return profile!;
}

export async function getProfileByUserId(userId: string): Promise<ICandidateProfile | null> {
  return CandidateProfile.findOne({ userId });
}

export async function getProfileById(profileId: string): Promise<ICandidateProfile | null> {
  return CandidateProfile.findById(profileId);
}
