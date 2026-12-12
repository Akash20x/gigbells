import React, { useState } from 'react';
import { updateProfile } from '../services/profileServices';
import { useDispatch } from 'react-redux';
import { ProfileData } from '../misc/types';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import ToastNotification from './ToastNotification';
import EditSkills from './EditSkills';
import { isValidURL } from '../misc';
import { AppDispatch } from '../redux/store';
import { socialPlatforms } from '../misc/socialPlatforms';

interface EditProfileProps {
  profile: ProfileData;
  setProfile: React.Dispatch<React.SetStateAction<ProfileData>>; 
  handleClose: () => void;
}

const EditProfile = ({ profile, setProfile, handleClose }: EditProfileProps) => {

  
  const dispatch = useDispatch<AppDispatch>();
  const [isSaving, setIsSaving] = useState(false);
  const [showSocialErrors, setShowSocialErrors] = useState(false);

  const socialErrors = profile.social.map((item, index) => {
    const hasContent = Boolean(item.platform || item.link.trim());
    return {
      platform: hasContent && !item.platform ? 'Choose a platform.'
        : item.platform && profile.social.some((other, otherIndex) => otherIndex !== index && other.platform === item.platform) ? 'This platform is already added.' : '',
      link: hasContent && !item.link.trim() ? 'Enter a URL.'
        : item.link.trim() && !isValidURL(item.link.trim()) ? 'Enter a valid URL starting with https://.' : '',
    };
  });
  const usedPlatforms = new Set(profile.social.map((item) => item.platform).filter(Boolean));
  const canAddSocial = usedPlatforms.size < socialPlatforms.length && profile.social.length < socialPlatforms.length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setShowSocialErrors(true);
    if (socialErrors.some((error) => error.platform || error.link)) {
      document.getElementById('social-links-heading')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }



    setIsSaving(true);
    try {
      await dispatch(updateProfile({ ...profile, social: profile.social.filter((item) => item.platform && item.link.trim()).map((item) => ({ ...item, link: item.link.trim() })) })).unwrap();
      ToastNotification("Profile Updated");
      handleClose();
    } catch (error) {
      ToastNotification(typeof error === 'string' ? error : 'Could not update your profile.');
    } finally {
      setIsSaving(false);
    }

  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };


  const handleSocialChange = (index: number, field: 'platform' | 'link', value: string) => {    
    const newSocial = [...profile.social];
    newSocial[index] = { ...newSocial[index], [field]: value }; 
    setProfile(prev => ({ ...prev, social: newSocial }));
  };


  return (
    <div className="fixed inset-0 z-10 overflow-y-auto">
      <div className="flex min-h-full justify-center text-center items-center p-2 md:p-4">
        <div className="fixed inset-0 bg-gray-300 bg-opacity-50 transition-opacity"></div>
        <div className="relative transform rounded-lg bg-white text-left shadow-xl transition-all py-8 md:py-12 px-8 md:px-16 sm:my-8 w-full max-w-6xl h-4/5">
          <div className="relative max-w-full">

            <div className="absolute right-0 top-0 pr-4 pt-[0.2rem] md:pt-4">
              <button
                className="rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 cursor-pointer"
                onClick={handleClose}
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="text-xl md:text-3xl font-bold mb-12 text-neutral-700 text-center">
              Update your profile
            </div>
            <form className="flex flex-col gap-8">
              <div className="w-full border-2 rounded-2xl px-4 sm:px-6 py-2 sm:py-3 flex flex-col focus-within:border-black">
                <label className="text-sm" htmlFor="name">Full name</label>
                <input
                  className="sm:text-md disabled:bg-gray-100 disabled:cursor-not-allowed outline-none"
                  autoFocus
                  type="text"
                  name="name"
                  value={profile.name}
                  onChange={handleInputChange}
                />
              </div>
              <div className="w-full border-2 rounded-2xl px-4 sm:px-6 py-2 sm:py-3 flex flex-col focus-within:border-black">
                <label className="text-sm" htmlFor="description">Bio</label>
                <textarea
                  className="sm:text-md disabled:bg-gray-100 disabled:cursor-not-allowed outline-none"
                  rows={4}
                  name="description"
                  value={profile.description}
                  onChange={handleInputChange}
                ></textarea>
              </div>
       
              <EditSkills
                skillsData = {profile?.skills}
                onAddSkill={(skill) => setProfile((current) => ({ ...current, skills: [...current.skills, skill] }))}
                onRemoveSkill={(skill) => setProfile((current) => ({ ...current, skills: current.skills.filter((item) => item !== skill) }))}
              />

              <div className="w-full border-2 rounded-2xl px-4 sm:px-6 py-2 sm:py-3 flex flex-col focus-within:border-black">
                <label className="text-sm" htmlFor="location">Location</label>
                <input
                  type="text"
                  name="location"
                  value={profile.location}
                  onChange={handleInputChange}
                  className='outline-none'
                />
              </div>
              <div className="w-full border-2 rounded-2xl px-4 sm:px-6 py-2 sm:py-3 flex flex-col focus-within:border-black">
                <label className="text-sm" htmlFor="username">Username</label>
                <input
                  type="text"
                  name="username"
                  value={profile.userName}
                  className='outline-none'
                  readOnly
                />
              </div>
              <section aria-labelledby="social-links-heading" className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-6">
                <div className="mb-5">
                  <h2 id="social-links-heading" className="text-lg font-semibold text-slate-900">Social links</h2>
                  <p className="mt-1 text-sm text-slate-600">Help visitors find your work elsewhere. Add each platform once.</p>
                </div>
                <div className="space-y-3">
                {profile?.social?.map((socialItem, index) => (
                  <div key={index} className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
                    <div className="grid gap-3 sm:grid-cols-[minmax(10rem,13rem)_minmax(0,1fr)_2.5rem] sm:items-start">
                    <div>
                    <label htmlFor={`social-platform-${index}`} className="mb-1 block text-xs font-semibold text-slate-600">Platform</label>
                    <select
                      id={`social-platform-${index}`}
                      className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                      value={socialItem.platform}
                      onChange={(e) => handleSocialChange(index, 'platform', e.target.value)}
                      aria-invalid={showSocialErrors && Boolean(socialErrors[index].platform)}
                    >
                      <option value="">Select platform</option>
                      {socialItem.platform && !socialPlatforms.some((platform) => platform.value === socialItem.platform) && <option value={socialItem.platform}>{socialItem.platform}</option>}
                      {socialPlatforms.map((platform) => <option key={platform.value} value={platform.value} disabled={platform.value !== socialItem.platform && usedPlatforms.has(platform.value)}>{platform.label}</option>)}
                    </select>
                    {showSocialErrors && socialErrors[index].platform && <p className="mt-1 text-xs text-red-600">{socialErrors[index].platform}</p>}
                    </div>
                    <div className="min-w-0">
                      <label htmlFor={`social-link-${index}`} className="mb-1 block text-xs font-semibold text-slate-600">Profile URL</label>
                      <input
                        id={`social-link-${index}`}
                        className="h-11 w-full min-w-0 rounded-lg border border-slate-300 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                        type="url"
                        placeholder="https://example.com/your-profile"
                        value={socialItem.link}
                        onChange={(e) => handleSocialChange(index, 'link', e.target.value)}
                        aria-invalid={showSocialErrors && Boolean(socialErrors[index].link)}
                      />
                      {showSocialErrors && socialErrors[index].link && <p className="mt-1 text-xs text-red-600">{socialErrors[index].link}</p>}
                    </div>
                        <button type="button" className="ml-auto inline-flex h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-slate-500 hover:bg-red-50 hover:text-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 sm:ml-0 sm:mt-5 sm:w-11 sm:justify-center sm:px-0" aria-label={`Remove social link ${index + 1}`}
                        onClick={() => setProfile(prevProfile => ({
                          ...prevProfile,
                          social: prevProfile.social.filter((_, i) => i !== index),
                        }))}
                      >
                        <FiTrash2 aria-hidden="true" className="h-5 w-5" />
                          <span className="sm:hidden">Remove link</span>
                        </button>
                    </div>
                  </div>
                ))}
                </div>
                {canAddSocial ? (
                <button
                  type="button"
                  className="mt-4 inline-flex items-center gap-2 rounded-lg border border-blue-300 bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500"
                  onClick={() => setProfile(prevProfile => ({
                    ...prevProfile,
                    social: [...prevProfile.social, { platform: '', link: '' }],
                  }))}
                >
                  <FiPlus aria-hidden="true" /> Add link
                </button>
                ) : <p className="mt-4 text-sm text-slate-500">All available platform slots are in use.</p>}
              </section>
            </form>
            <div className='flex items-center gap-4 mt-8'>
              <button
                className="py-2 px-5 font-semibold bg-gray-800 text-white rounded-full"
                onClick={handleSubmit}
                disabled={isSaving}
              >
                {isSaving ? 'Saving…' : 'Save Changes'}
              </button>
              <button
                className="py-2 px-5 font-semibold bg-gray-500 text-white rounded-full"
                onClick={handleClose}
                disabled={isSaving}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditProfile;
