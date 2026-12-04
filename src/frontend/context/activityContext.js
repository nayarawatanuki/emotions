import React, { useContext, useState, useEffect } from 'react'

export const ActivityContext = React.createContext()

const ActivityProvider = ({ children }) => {
    const [activity_id, setActivity_id] = useState();

    useEffect(() => {
        const savedActivity = window.sessionStorage.getItem('activity');
        if(savedActivity) {
            const {id} = JSON.parse(savedActivity);
            setActivity_id(id);
        }
    }, [])

    function saveId(id) {
        window.sessionStorage.setItem('activity', JSON.stringify({ id }));
        setActivity_id(id);
    }

    return (
        <ActivityContext.Provider
            value={{
                activity_id,
                saveId
            }}
        >
            {children}
        </ActivityContext.Provider>
    )
}

export default ActivityProvider

export function useActivityContext() {
    const context = useContext(ActivityContext)

    if (!context) {
        console.error();
        throw new Error('useActivityContext must be used within a ActivityContext.Provider.')
    }

    return context
}
