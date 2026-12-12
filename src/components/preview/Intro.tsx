import { useEffect, useState } from "react"
import { CiLocationOn } from "react-icons/ci";
import { useSelector } from "react-redux";
import { Link, useLocation, useParams } from "react-router-dom";
import SocialPlatformIcon from '../SocialPlatformIcon';
import { socialPlatformLabel } from '../../misc/socialPlatforms';
import defaultImg from "../../assets/default.svg"
import downArrow from "../../assets/downarrow.svg"
import { getSkillEmoji } from "../../misc";
import { ProfileData, User } from "../../misc/types";

const Intro = () => {

    const state = useSelector((state: { user: User }) => state.user);

    const { profile, profileImage, token } = state;
    
    const [previewSrc, setPreviewSrc] = useState<string | null>(null);

    const [profileData, setProfileData] = useState<ProfileData>({
        name: '',
        description: '',
        skills: [],
        location: '',
        social: [],
        userName: ''
    });
    
    const { username } = useParams();
    
    useEffect(() => {
        if (profile) {
            setProfileData(profile);
        }

        if(profileImage){
            setPreviewSrc(profileImage);
        }
    }, [profile, profileImage]);

                  
    const location = useLocation();
    const [showAllSkills, setShowAllSkills] = useState(false);
            
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= 768) {
                setShowAllSkills(false);
            }
        };
        window.addEventListener('resize', handleResize);
        handleResize();
        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, []);


  return (
    <>
        <div className="relative z-10 max-w-7xl mx-auto">
            {!token && <div className="mx-auto flex w-full max-w-7xl items-center justify-start px-6 py-5 md:hidden">
                <Link
                    to={`/${username}/contact`}
                    className="get-in rounded-full px-4 py-1.5 text-[15px] font-bold text-white transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-700"
                >
                    Get in touch
                </Link>
            </div>}
            <div className="w-full">
                <div className={`flex text-gray-700 min-h-64 hero-background border border-pink-200 shadow-lg flex-col-reverse lg:flex-row md:mx-20 lg:mx-28 gap-0 lg:gap-5 rounded-3xl p-6 lg:px-20 lg:pt-12 ${profileData?.social?.length>0 ? 'lg:pb-8': 'lg:pb-24'}  rad-hero`}>
                    <div className="flex w-full min-w-0 text-center lg:flex-1 lg:text-left flex-col gap-3">
                        <h1 className="text-3xl lg:text-4xl font-bold">{profileData.name}</h1>
                        <p className="text-lg lg:text-xl py-2 break-words">{profileData.description}</p>
                        <div className="hidden md:flex flex-wrap justify-center lg:justify-start gap-2">
                            {profileData?.skills?.map((skill, index) => (
                                <div key={index} className="inline-flex bg-[#fdfaf1] items-center text-sm border border-slate-500 rounded-full px-4 py-1">
                                <div className="pr-1">{getSkillEmoji(skill)}</div> 
                                {skill}
                                </div>
                            ))}
                        </div>
                        <div className="flex md:hidden flex-wrap justify-center lg:justify-start gap-2">
                            {showAllSkills
                                ? profileData?.skills?.map((skill, index) => (
                                    <div key={index} className="inline-flex bg-white items-center text-sm border rounded-full px-4 py-2">
                                    <div className="pr-1">{getSkillEmoji(skill)}</div> {skill}
                                    </div>
                                ))
                                : profileData?.skills?.slice(0, 4)?.map((skill, index) => (
                                    <div key={index} className="inline-flex bg-white items-center text-sm border rounded-full px-4 py-2">
                                    <div className="pr-1">{getSkillEmoji(skill)}</div> {skill}
                                    </div>
                                ))}
                        </div>

                        {!showAllSkills && profileData?.skills?.length > 3 && (
                            <button
                                onClick={() => setShowAllSkills(true)}
                                className="md:hidden font-bold py-1 px-2"
                            >                            
                                <img src={downArrow} alt="down arrow" className="inline -mt-1 h-4" /> &nbsp;
                                    Show more Skills
                                    &nbsp; 
                                <img src={downArrow} alt="down arrow" className="inline -mt-1 h-4" />
                            </button>
                        )}
                    </div>

                    <div className="flex w-full shrink-0 flex-col items-center justify-center gap-3 lg:w-64 lg:justify-end lg:gap-5">
                        <div className="mb-4 h-48 w-48 overflow-hidden rounded-full md:h-56 md:w-56 lg:mb-0 lg:h-64 lg:w-64">
                            <img
                                src={previewSrc ? previewSrc : defaultImg}
                                alt={profileData.name ? `${profileData.name}'s profile` : "Profile"}
                                className="h-full w-full object-cover"
                            />
                        </div>
                        <div className="flex justify-center gap-4 items-center lg:flex-col lg:gap-2">
                    
                            {profileData.location && 
                                <div className="flex items-center gap-2">
                                    <CiLocationOn className="text-2xl font-bold" />
                                    <span className="text-lg font-bold">{profileData.location}</span>
                                </div>
                            }  

                            <div className="flex items-center gap-2">
                                {profileData?.social?.filter((soc) => soc.link).map((soc, index) => {
                                    return <a key={`${soc.platform}-${index}`} href={soc.link} target="_blank" rel="noopener noreferrer" aria-label={socialPlatformLabel(soc.platform)} className="rounded-md text-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500"><SocialPlatformIcon platform={soc.platform} className="h-6 w-6" /></a>;
                                })}
                            </div>
                        </div>    
                    </div>
                </div>
            </div>
            <div className="mx-auto max-w-4xl px-4 lg:px-0">
                <div className="flex lg:flex flex-col-reverse md:flex-row gap-8 w-full max-w-4xl mx-auto mt-8">
                    <div className="flex-1 flex justify-evenly sm:justify-start text-lg sm:text-2xl lg:text-2xl font-bold text-gray-600 gap-16 min-h-[3rem]">
                            
                            <Link to={`/${username}`} className="flex items-center relative hover:text-gray-900 text-gray-900">
                                Portfolio
                                <div className={`absolute bottom-0 w-full h-1 rounded ${location.pathname === `/${username}` ? 'get-in' : ''} to-light-purple`}></div>
                            </Link>
                        
                            <Link to={`/${username}/about`} className="flex items-center relative hover:text-gray-900 text-gray-600">
                                About
                                <div className={`absolute bottom-0 w-full h-1 rounded ${location.pathname === `/${username}/about` ? 'get-in' : ''}`}></div>
                            </Link>
                        
                            <Link to={`/${username}/services`}  className="flex items-center relative hover:text-gray-900 text-gray-600">
                                Services
                                <div className={`absolute bottom-0 w-full h-1 rounded ${location.pathname === `/${username}/services` ? 'get-in' : ''}`}></div>
                            </Link>
                        
                    </div>
                  

                    <Link
                        to={`/${username}/contact`}
                        className="hidden lg:flex text-white text-center font-bold text-sm md:text-lg lg:text-2xl px-3 lg:px-8 py-1.5 md:px-2 lg:py-3 rounded-full get-in"
                    >
                        Get in touch
                    </Link>

                </div>
            </div>
        </div>
    </>
  )
}

export default Intro
