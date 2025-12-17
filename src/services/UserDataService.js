const STORAGE_KEY = 'tcf_user_data';

const defaultData = {
    settings: {
        difficulty: 'normal', // normal, hard
        theme: 'light'
    },
    results: []
};

// Helper to get data from storage
const getData = () => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : defaultData;
};

// Helper to save data to storage
const saveData = (data) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const UserDataService = {
    // Get all settings
    getSettings: async () => {
        const data = getData();
        return data.settings;
    },

    // Update settings
    saveSettings: async (newSettings) => {
        const data = getData();
        data.settings = { ...data.settings, ...newSettings };
        saveData(data);
        return data.settings;
    },

    // Get all results
    getResults: async () => {
        const data = getData();
        return data.results;
    },

    // Save a new result
    saveResult: async (result) => {
        const data = getData();
        const newResult = {
            id: Date.now(),
            date: new Date().toISOString(),
            ...result
        };
        data.results.unshift(newResult); // Add to beginning
        saveData(data);
        return newResult;
    },

    // Clear all data
    clearData: async () => {
        localStorage.removeItem(STORAGE_KEY);
        return true;
    }
};
