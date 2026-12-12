import { createSlice } from '@reduxjs/toolkit';
import { fetchUserInfo, signIn, signInWithGoogle, signUp } from '../services/authServices';
import { updateProfile, editProfileImage, fetchUserPortfolio, fetchPortfolioPreview, createAbout, createPosition, deletePosition, updatePosition, createEducation, deleteEducation, updateEducation, createService, deleteService, updateService, fetchPublicContactSettings, savePortfolioDesign, saveResponseEmail, verifyResponseEmail } from '../services/profileServices';
import { AxiosErrorResponse, User } from '../misc/types';

const ownerUserNameFromToken = (token: string | null): string => {
    if (!token) return '';
    try {
        const payload = token.split('.')[1];
        if (!payload) return '';
        const normalizedPayload = payload.replace(/-/g, '+').replace(/_/g, '/');
        return JSON.parse(atob(normalizedPayload)).userName ?? '';
    } catch {
        return '';
    }
};

const storedToken = localStorage.getItem("token");

const initialState: User = {
    loading: false,
    previewLoading: false,
    error: null, 
    token: storedToken,
    profile: {
        name: '',
        description: '',
        location: '',        
        skills: [],
        social: [], 
        userName: ''
    },
    ownerUserName: ownerUserNameFromToken(storedToken),
    accountEmail: '',
    profileImage: '',
    about: "",
    positions: [],
    showPositionModal: false,
    isNewPosition: false,
    editPosition: {
        positionIndex: -1,
        title: '',
        company: '',
        location: '',
        isCurrentPosition: false,
        startedAt: {
            month: '',
            year: ''
        },
        endedAt: {
            month: '',
            year: ''
        },
        description: ''
    },
    educationItems: [],
    showEducationModal: false,
    isNewEducationItem: false,
    editEducation: {
        educationIndex: -1,
        title: '',
        location: '',
        startedAtYear: '',
        endedAtYear: '',
        description: ''
    },
    services: [],
    showServiceModal: false,
    previewServiceModal: false,
    isNewService: false,
    currentService: "",
    contactAvailable: false,
    editService: {
        serviceIndex: -1,
        name: '',
        feeType: '',
        fixedCost: {
            currency: 'INR',
            cost: '',
            durationType: ''
        },
        skills: [],
        description: '',
        deliverables: ''
    },

};

const userSlice = createSlice({
    name: 'user',
    initialState,
    reducers: {
        logOut(state) {
            localStorage.removeItem("token")
            state.token = null;
            state.ownerUserName = '';
            state.error = null;
        },
        setAbout(state, action) {
            state.about = action?.payload
        },
        setProfileSkill(state,action ){ 
            const { skill } = action.payload;

            state.profile = {
                ...state.profile,
                skills : [...(state.profile?.skills || []), skill],
            };
        },  
        removeProfileSkill(state, action) {
            const { skill } = action.payload;

            state.profile = {
                ...state.profile,
                skills : state.profile?.skills?.filter(s => s !== skill) || [],
            };
        
        },
        setEditPosition(state, action) {
            const { field, value } = action.payload;

            const nestedFields = {
                startedAtYear: "startedAt.year",
                startedAtMonth: "startedAt.month",
                endedAtYear: "endedAt.year",
                endedAtMonth: "endedAt.month",
            };
            
            type NestedFieldKeys = keyof typeof nestedFields;
            type ParentKeys = "startedAt" | "endedAt"; 
            
            if (field in nestedFields) {
                const [parent, child] = nestedFields[field as NestedFieldKeys].split(".");
                state.editPosition = {
                    ...state.editPosition,
                    [parent]: {
                        ...(state.editPosition[parent  as ParentKeys]),
                        [child]: value,
                    },
                };
            }

            else {
                state.editPosition = { ...state.editPosition, [field]: value };
            }
            
           
        },
        setShowPositionModal(state,action){
            state.showPositionModal = action.payload
        },
        resetEditPosition(state) {
            state.editPosition = {
                positionIndex: -1,
                title: '',
                company: '',
                location: '',
                isCurrentPosition: false,
                startedAt: {
                    month: '',
                    year: ''
                },
                endedAt: {
                    month: '',
                    year: ''
                },
                description: ''
            }
          },
        setUpdatePosition(state,action){
            const {
                positionIndex,
                title,
                company,
                location,
                isCurrentPosition,
                startedAt,
                endedAt,
                description
            } = action.payload;

            state.editPosition = {
                ...state.editPosition,
                positionIndex,
                title,
                company,
                location,
                isCurrentPosition,
                startedAt,
                endedAt,
                description
            };



        },
        setEditEducation(state, action) {
            const { field, value } = action.payload;
        
                // Handle other fields dynamically
                state.editEducation = {
                    ...state.editEducation,
                    [field]: value,
                };
        },
        setShowEducationModal(state,action){
            state.showEducationModal = action.payload
        },
        resetEditEducation(state) {
            state.editEducation = {
                educationIndex: -1,
                title: '',
                location: '',
                startedAtYear: '',
                endedAtYear: '',
                description: ''                
            }
          },
        setUpdateEducation(state,action){
            const {
                educationIndex,
                title,
                location,
                startedAtYear,
                endedAtYear,
                description  
            } = action.payload;

            state.editEducation = {
                ...state.editEducation,
                educationIndex,
                title,
                location,
                startedAtYear,
                endedAtYear,
                description  
            };

            

        },
        setServiceSkill(state,action){
            const { skill } = action.payload;

            state.editService = {
                ...state.editService,
                skills: [...(state.editService?.skills || []), skill],
            };

        },
        setEditService(state, action) {
            const { field, value } = action.payload;

            if (field === 'feeType' && value === 'Fixed fee' && !state.editService.fixedCost?.currency) {
                state.editService.fixedCost = { ...state.editService.fixedCost, currency: 'INR' };
            }

            if(field === 'currency' || field === 'cost' || field === 'durationType'){
                state.editService = {
                    ...state.editService,
                    fixedCost: {
                        ...state.editService.fixedCost,
                        [field]: value
                    },
                };
                return
            }
        
                state.editService = {
                    ...state.editService,
                    [field]: value,
                };
        },

        setCurrentService(state, action) {
            state.currentService = action?.payload
        },

        setShowServiceModal(state,action){
            state.showServiceModal = action.payload
        },
        setPreviewServiceModal(state,action){
            state.previewServiceModal = action.payload
        },
        resetEditService(state) {
            state.editService = {
                serviceIndex: -1,
                name: '',
                feeType: '',
                fixedCost: {
                    currency: 'INR',
                    cost: '',
                    durationType: ''
                },
                skills: [],
                description: '',
                deliverables: ''         
            }
          },
        setUpdateService(state,action){
            const {
                serviceIndex,
                name,
                feeType,
                fixedCost,
                skills,
                description,
                deliverables 
            } = action.payload;

            state.editService = {
                ...state.editService,
                serviceIndex,
                name,
                feeType,
                fixedCost: { ...fixedCost, currency: fixedCost?.currency || 'INR' },
                skills,
                description,
                deliverables 
            };

        },
        setIsNewPosition(state,action){
            state.isNewPosition = action.payload
        },
        setIsNewEducationItem(state,action){
            state.isNewEducationItem = action.payload
        },
        setIsNewService(state,action){
            state.isNewService = action.payload
        },
        removeServiceSkill(state, action) {
            const { skill } = action.payload;
        
            state.editService = {
                ...state.editService,
                skills: state.editService.skills?.filter(s => s !== skill) || [],
            };
        },


    },
    extraReducers: (builder) => {
        builder.addCase(signUp.fulfilled, (_, action) => {  
            localStorage.setItem("token", action.payload.token)
            return { ...initialState, token: action.payload.token, ownerUserName: ownerUserNameFromToken(action.payload.token) }
        })
        builder.addCase(signUp.rejected, (state, action) => {  
            state.error = (action.payload as AxiosErrorResponse).message;
        })

        builder.addCase(signIn.fulfilled, (_, action) => {
            localStorage.setItem("token", action.payload.token);  
            return { ...initialState, token: action.payload.token, ownerUserName: ownerUserNameFromToken(action.payload.token) }
        })

        builder.addCase(signIn.rejected, (state, action) => {
            state.error = (action.payload as AxiosErrorResponse).message;
        })
        builder.addCase(signInWithGoogle.fulfilled, (_, action) => {
            localStorage.setItem("token", action.payload.token);
            return { ...initialState, token: action.payload.token, ownerUserName: ownerUserNameFromToken(action.payload.token) };
        })
        builder.addCase(signInWithGoogle.rejected, (state, action) => {
            state.error = (action.payload as AxiosErrorResponse).message;
        })
        builder.addCase(updateProfile.fulfilled, (state, action) => {
            state.error = null
            state.profile = { ...state.profile, ...action.payload }
        })
        builder.addCase(updateProfile.rejected, (state, action) => {
            state.error = (action.payload as AxiosErrorResponse).message;
        })
        builder.addCase(editProfileImage.fulfilled, (state, action) => {
            state.error = null
            state.profileImage = action.payload
        })
        builder.addCase(editProfileImage.rejected, (state, action) => {
            state.error = (action.payload as AxiosErrorResponse).message;
        })


        builder.addCase(fetchUserInfo.fulfilled, (state, action) => {
            state.error = null
            const payload = action.payload;
            state.profile.userName = payload?.user?.userName
            state.ownerUserName = payload?.user?.userName ?? ''
        }) 
        builder.addCase(fetchUserInfo.rejected, (state, action) => {
            state.error = (action.payload as AxiosErrorResponse).message;
        })


        builder.addCase(fetchUserPortfolio.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        builder.addCase(fetchUserPortfolio.fulfilled, (state, action) => {
            state.loading = false;
            state.error = null
            const { name, description, skills, location, responseEmail, responseEmailVerified, pendingResponseEmail, social = [],
                  userName, image, about, positions, educationRecords, services } = action.payload.profile;

            // A profile is created lazily for a new account and has only a
            // username/name at first. Normalize optional collections before
            // the dashboard tries to edit them.
            const profileSkills = Array.isArray(skills) ? skills : [];
            const profileSocial = Array.isArray(social) ? social : [];

            state.accountEmail = action.payload.accountEmail ?? '';
            state.ownerUserName = userName;

            state.profile = {
                name: name,
                activeDesign: action.payload.profile.activeDesign,
                description,
                skills: profileSkills,
                location: typeof location === "string" && location.trim() ? location : "India",
                responseEmail,
                responseEmailVerified,
                pendingResponseEmail,
                social: profileSocial.length === 0 ? [{ platform: "", link: "" }] : profileSocial,
                userName
            };

            state.about = about

            state.positions = positions

            state.educationItems = educationRecords

            state.services = services

            state.profileImage = image
        })
        builder.addCase(fetchUserPortfolio.rejected, (state, action) => {
            state.loading = false;
            const message = (action.payload as AxiosErrorResponse | undefined)?.message ?? 'Could not load your profile.';

            if (message === 'Invalid token') {
                localStorage.removeItem("token");
                state.token = null;
                state.error = null;
                return;
            }

            state.error = message;
        })
        builder.addCase(saveResponseEmail.fulfilled, (state, action) => {
            state.profile.pendingResponseEmail = action.payload.pendingResponseEmail;
            state.error = null;
        })
        builder.addCase(saveResponseEmail.rejected, (state, action) => {
            state.error = (action.payload as AxiosErrorResponse).message;
        })
        builder.addCase(verifyResponseEmail.fulfilled, (state, action) => {
            state.profile.responseEmail = action.payload.responseEmail;
            state.profile.responseEmailVerified = action.payload.responseEmailVerified;
            state.profile.pendingResponseEmail = undefined;
            state.error = null;
        })
        builder.addCase(verifyResponseEmail.rejected, (state, action) => {
            state.error = (action.payload as AxiosErrorResponse).message;
        })
        builder.addCase(fetchPortfolioPreview.pending, (state) => {
            state.previewLoading = true;
        })
        builder.addCase(savePortfolioDesign.fulfilled, (state, action) => {
            state.profile.activeDesign = action.payload;
        })
        builder.addCase(fetchPortfolioPreview.fulfilled, (state, action) => {
            state.previewLoading = false;
            state.error = null
            const { name, description, skills, location, social = [], 
                  userName, image, about, positions, educationRecords, services } = action.payload.profile;

            state.profile = {
                ...state.profile,
                name,
                description,
                skills,
                location,
                social: social.length === 0 ? [{ platform: "", link: "" }] : social,
                userName
            };


            state.about = about

            state.positions = positions

            state.educationItems = educationRecords

            state.services = services

            state.profileImage = image
        })
        builder.addCase(fetchPortfolioPreview.rejected, (state, action) => {
            if (action.meta.aborted) return;
            state.previewLoading = false;
            state.error = (action.payload as AxiosErrorResponse | undefined)?.message ?? "Portfolio unavailable";
        })
        builder.addCase(fetchPublicContactSettings.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        builder.addCase(fetchPublicContactSettings.fulfilled, (state, action) => {
            state.loading = false;
            state.error = null
            state.services = action.payload.services
            state.contactAvailable = Boolean(action.payload.contactAvailable)
        })
        builder.addCase(fetchPublicContactSettings.rejected, (state, action) => {
            state.loading = false;
            state.error = (action.payload as AxiosErrorResponse | undefined)?.message ?? 'Could not load services.';
        })
        builder.addCase(createAbout.fulfilled, (state, action) => {  
            state.error = null
            state.about = action.payload.about;
        })
        builder.addCase(createAbout.rejected, (state, action) => {
            state.error = (action.payload as AxiosErrorResponse).message;
        })
        builder.addCase(createPosition.fulfilled, (state, action) => {  
            state.error = null
            state.positions = action.payload.positions;
        })
        builder.addCase(createPosition.rejected, (state, action) => {
            state.error = (action.payload as AxiosErrorResponse).message;
        })
        builder.addCase(deletePosition.fulfilled, (state, action) => {  
            state.positions = action.payload.positions
        })
        builder.addCase(deletePosition.rejected, (state, action) => {  
            state.error = (action.payload as AxiosErrorResponse).message;
        })
        builder.addCase(updatePosition.fulfilled, (state, action) => {  
            state.error = null
            state.positions = action.payload.positions;
        })
        builder.addCase(updatePosition.rejected, (state, action) => {  
            state.error = (action.payload as AxiosErrorResponse).message;
        })

        builder.addCase(createEducation.fulfilled, (state, action) => {  
            state.error = null
            state.educationItems = action.payload.education;
        })
        builder.addCase(createEducation.rejected, (state, action) => {
            state.error = (action.payload as AxiosErrorResponse).message;
        })
        builder.addCase(deleteEducation.fulfilled, (state, action) => {  
            state.educationItems = action.payload.education
        })
        builder.addCase(deleteEducation.rejected, (state, action) => {  
            state.error = (action.payload as AxiosErrorResponse).message;
        })
        builder.addCase(updateEducation.fulfilled, (state, action) => {  
            state.error = null
            state.educationItems = action.payload.education;
        })
        builder.addCase(updateEducation.rejected, (state, action) => {  
            state.error = (action.payload as AxiosErrorResponse).message;
        })

        builder.addCase(createService.fulfilled, (state, action) => {  
            state.error = null
            state.services = action.payload.services;
        })
        builder.addCase(createService.rejected, (state, action) => {
            state.error = (action.payload as AxiosErrorResponse).message;
        })
        builder.addCase(deleteService.fulfilled, (state, action) => {  
            state.services = action.payload.services
        })
        builder.addCase(deleteService.rejected, (state, action) => {  
            state.error = (action.payload as AxiosErrorResponse).message;
        })
        builder.addCase(updateService.fulfilled, (state, action) => {  
            state.error = null
            state.services = action.payload.services;
        })
        builder.addCase(updateService.rejected, (state, action) => {  
            state.error = (action.payload as AxiosErrorResponse).message;
        })
    }
});

export const { 
    logOut, 
    setAbout, 
    setProfileSkill, 
    removeProfileSkill, 
    setEditPosition,
    setShowPositionModal, 
    setUpdatePosition,
    resetEditPosition, 
    setUpdateEducation, 
    resetEditEducation, 
    setShowEducationModal,
    setIsNewPosition, 
    setIsNewEducationItem,
    setEditEducation, 
    setEditService, 
    setCurrentService, 
    setShowServiceModal, 
    resetEditService, 
    setUpdateService,
    setIsNewService, 
    setServiceSkill, 
    removeServiceSkill, 
    setPreviewServiceModal
    } = userSlice.actions;

export default userSlice.reducer;
