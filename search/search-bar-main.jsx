import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client using Vite environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default function SearchBarMain({ onSelect }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchPresets = useCallback(async (searchTerm) => {
    if (!searchTerm.trim()) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    const { data, error } = await supabase
      .from('preset_with_username')
      .select('id, name, description, thumbnail_url, username, likes')
      .ilike('name', `%${searchTerm}%`)
      .limit(20);

    if (!error && data) {
      setResults(data);
    } else {
      setResults([]);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    const debounceTimeout = setTimeout(() => {
      fetchPresets(query);
    }, 300);

    return () => clearTimeout(debounceTimeout);
  }, [query, fetchPresets]);

  return (
    <div className="search-bar-main">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search presets..."
        className="search-input"
      />
      
      {isLoading && <div className="search-loading">Searching...</div>}
      
      {!isLoading && results.length > 0 && (
        <ul className="search-results">
          {results.map((preset) => (
            <li 
              key={preset.id} 
              className="search-result-item" 
              onClick={() => onSelect && onSelect(preset)}
            >
              <strong>{preset.name}</strong>
              <span className="author"> by {preset.username || 'Anonymous'}</span>
            </li>
          ))}
        </ul>
      )}
      
      {!isLoading && query.length > 0 && results.length === 0 && (
        <div className="search-empty">No results found.</div>
      )}
    </div>
  );
}