import React, { useState, useEffect, useCallback } from 'react';

// NOTE: Since this is now a web application, we use an empty string for the API_BASE_URL 
// which means it will connect to the same host/port the web app is served from.
const API_BASE_URL = ''; 

// --- Component to render individual list items ---
const ItemCard = ({ name, description, price, type }) => (
    <div className="p-4 border-b border-gray-100 flex flex-col hover:bg-indigo-50 transition-colors">
        <p className="text-lg font-semibold text-gray-800 mb-1">{name}</p>
        {type === 'item' && (
            <>
                <p className="text-sm font-medium text-indigo-600">Price: ${price.toFixed(2)}</p>
                {description && <p className="text-xs text-gray-500 mt-1">{description}</p>}
            </>
        )}
        {type === 'user' && (
             <p className="text-sm font-medium text-purple-600">Email: {description}</p>
        )}
    </div>
);

// --- Main Application Component ---
const App = () => {
    // State for Item Search
    const [itemKeyword, setItemKeyword] = useState('');
    const [itemResults, setItemResults] = useState([]);
    const [itemLoading, setItemLoading] = useState(false);

    // State for User Search
    const [userKeyword, setUserKeyword] = useState('');
    const [userResults, setUserResults] = useState([]);
    const [userLoading, setUserLoading] = useState(false);

    // Debounce function utility (common for search)
    const debounce = (func, delay) => {
        let timeoutId;
        const debounced = function(...args) {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => {
                func.apply(this, args);
            }, delay);
        };
        // Add a cancel function for cleanup
        debounced.cancel = () => clearTimeout(timeoutId);
        return debounced;
    };

    // ------------------------------------
    // 1. ITEM SEARCH LOGIC
    // ------------------------------------
    const fetchItems = useCallback(async (keyword) => {
        // If keyword is empty, clear results and stop
        if (keyword.trim().length === 0) {
            setItemResults([]);
            return;
        }

        setItemLoading(true);
        try {
            const url = `${API_BASE_URL}/items?q=${encodeURIComponent(keyword)}`;
            const response = await fetch(url);

            if (!response.ok) {
                console.error('API Error: Failed to fetch items.', response.status);
                // Display error message to user
                setItemResults([{ name: `Error: Failed to fetch items (Status: ${response.status})`, description: 'Check server console for details.', price: 0, _id: 'error-item' }]);
                return;
            }

            const data = await response.json();
            setItemResults(data);
        } catch (error) {
            console.error("Item Fetch Error:", error);
            setItemResults([{ name: 'Network Error: Could not connect to server.', description: 'Please ensure your Node.js server is running.', price: 0, _id: 'network-error-item' }]);
        } finally {
            setItemLoading(false);
        }
    }, []);

    // Debounced version of fetchItems
    const debouncedItemFetch = useCallback(debounce(fetchItems, 300), [fetchItems]);

    // Effect to run search when itemKeyword changes
    useEffect(() => {
        // Ensure initial fetch runs only if keyword is not empty for true search behavior
        if (itemKeyword.trim().length > 0) {
            debouncedItemFetch(itemKeyword);
        } else {
             // If keyword is cleared, clear results immediately
             setItemResults([]);
        }
        return () => debouncedItemFetch.cancel();
    }, [itemKeyword, debouncedItemFetch]);


    // ------------------------------------
    // 2. USER SEARCH LOGIC
    // ------------------------------------
    const fetchUsers = useCallback(async (keyword) => {
        // If keyword is empty, clear results and stop
        if (keyword.trim().length === 0) {
            setUserResults([]);
            return;
        }

        setUserLoading(true);
        try {
            const url = `${API_BASE_URL}/users/search?q=${encodeURIComponent(keyword)}`;
            const response = await fetch(url);

            if (!response.ok) {
                console.error('API Error: Failed to fetch users.', response.status);
                // Display error message to user
                setUserResults([{ name: `Error: Failed to fetch users (Status: ${response.status})`, email: 'Check server console for details.', _id: 'error-user' }]);
                return;
            }

            const data = await response.json();
            setUserResults(data);
        } catch (error) {
            console.error("User Fetch Error:", error);
            setUserResults([{ name: 'Network Error: Could not connect to server.', email: 'Please ensure your Node.js server is running.', _id: 'network-error-user' }]);
        } finally {
            setUserLoading(false);
        }
    }, []);

    // Debounced version of fetchUsers
    const debouncedUserFetch = useCallback(debounce(fetchUsers, 300), [fetchUsers]);

    // Effect to run search when userKeyword changes
    useEffect(() => {
        if (userKeyword.trim().length > 0) {
            debouncedUserFetch(userKeyword);
        } else {
            setUserResults([]);
        }
        return () => debouncedUserFetch.cancel();
    }, [userKeyword, debouncedUserFetch]);


    // ------------------------------------
    // 3. RENDER FUNCTION
    // ------------------------------------
    return (
        <div className="min-h-screen bg-gray-50 p-6 sm:p-10 font-sans">
            <script src="https://kit.fontawesome.com/a076d05399.js" crossOrigin="anonymous"></script>
            <header className="text-center mb-10">
                <h1 className="text-4xl font-extrabold text-gray-900 mb-2">Web Search Demo</h1>
                <p className="text-lg text-gray-500 border-b pb-4">Full-Stack Search (React Web + Node.js/MongoDB)</p>
            </header>
            
            <main className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* --- ITEM SEARCH SECTION --- */}
                <div className="bg-white p-6 rounded-xl shadow-lg border border-indigo-100">
                    <h2 className="text-2xl font-semibold text-indigo-700 mb-4 border-b pb-3">
                        <i className="fas fa-box-open mr-2"></i> Product Search (Items)
                    </h2>
                    <input
                        type="text"
                        className="w-full p-3 border border-gray-300 rounded-lg text-gray-800 focus:ring-indigo-500 focus:border-indigo-500 transition duration-150"
                        placeholder="Search items by name..."
                        value={itemKeyword}
                        onChange={(e) => setItemKeyword(e.target.value)}
                    />

                    {/* Results Display */}
                    <div className="mt-4 bg-gray-50 rounded-lg overflow-hidden min-h-[100px] border border-gray-200">
                        {itemLoading && (
                            <div className="p-4 text-center">
                                {/* Font Awesome spinner icon */}
                                <svg className="animate-spin h-8 w-8 text-indigo-500 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <p className="text-gray-500 mt-2">Loading...</p>
                            </div>
                        )}
                        
                        {!itemLoading && itemKeyword.trim().length > 0 && itemResults.length === 0 && (
                            <div className="p-4 text-center">
                                <p className="text-gray-500 mt-2 italic">No items found matching "{itemKeyword}"</p>
                            </div>
                        )}
                        
                        {itemResults.map(item => (
                            <ItemCard 
                                key={item._id || item.name} 
                                name={item.name} 
                                description={item.description || ''}
                                price={item.price || 0}
                                type="item"
                            />
                        ))}
                    </div>
                </div>

                {/* --- USER SEARCH SECTION --- */}
                <div className="bg-white p-6 rounded-xl shadow-lg border border-purple-100">
                    <h2 className="text-2xl font-semibold text-purple-700 mb-4 border-b pb-3">
                        <i className="fas fa-users mr-2"></i> People Search (Users)
                    </h2>
                    <input
                        type="text"
                        className="w-full p-3 border border-gray-300 rounded-lg text-gray-800 focus:ring-purple-500 focus:border-purple-500 transition duration-150"
                        placeholder="Search users by name or email..."
                        value={userKeyword}
                        onChange={(e) => setUserKeyword(e.target.value)}
                    />

                    {/* Results Display */}
                     <div className="mt-4 bg-gray-50 rounded-lg overflow-hidden min-h-[100px] border border-gray-200">
                        {userLoading && (
                            <div className="p-4 text-center">
                                {/* Spinner for user search */}
                                <svg className="animate-spin h-8 w-8 text-purple-500 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <p className="text-gray-500 mt-2">Loading...</p>
                            </div>
                        )}

                        {!userLoading && userKeyword.trim().length > 0 && userResults.length === 0 && (
                            <div className="p-4 text-center">
                                <p className="text-gray-500 mt-2 italic">No users found matching "{userKeyword}"</p>
                            </div>
                        )}
                        
                        {userResults.map(user => (
                            <ItemCard 
                                key={user._id || user.name} 
                                name={user.name} 
                                description={user.email} 
                                price={0}
                                type="user"
                            />
                        ))}
                    </div>
                </div>

            </main>
            <footer className="text-center mt-10 text-gray-400 text-sm">
                *This front-end assumes your Node.js/Express server is running to fetch data.
            </footer>
        </div>
    );
};

export default App;