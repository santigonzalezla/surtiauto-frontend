'use client';

import {useEffect, useState} from 'react';

export function useDebounce<Value>(value: Value, delay = 300): Value
{
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() =>
    {
        const debounceTimer = setTimeout(() => setDebouncedValue(value), delay);
        return () => clearTimeout(debounceTimer);
    }, [value, delay]);

    return debouncedValue;
}
