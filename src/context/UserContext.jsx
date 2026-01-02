import React, { createContext, useState, useContext, useEffect } from 'react';

const UserContext = createContext(null);

export const UserProvider = ({ children }) => {
    const [profile, setProfile] = useState(null);

    useEffect(() => {
        const saved = localStorage.getItem('nutriguide_profile');
        if (saved) {
            try {
                setProfile(JSON.parse(saved));
            } catch (e) {
                console.error("Failed to parse profile", e);
            }
        }
    }, []);

    const saveProfile = (data) => {
        setProfile(data);
        localStorage.setItem('nutriguide_profile', JSON.stringify(data));
    };

    const deleteProfile = () => {
        setProfile(null);
        localStorage.removeItem('nutriguide_profile');
    };

    return (
        <UserContext.Provider value={{ profile, saveProfile, deleteProfile }}>
            {children}
        </UserContext.Provider>
    );
};

export const useUser = () => useContext(UserContext);
