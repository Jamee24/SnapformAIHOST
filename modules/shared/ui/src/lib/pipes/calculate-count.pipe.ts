import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'calculateCount',
  standalone: true,
})
export class CalculateCountPipe implements PipeTransform {
  transform(data: any, configList: any, ignoredList?: any) {
    let attempted = 0;

    // Handle null check for configList
    if (!data) {
      return 0;
    }

    // Handle case where data is an array
    const isDataArray = Array.isArray(data);

    // Create a set of ignored keys for faster lookup
    const ignoredKeys = new Set();
    if (ignoredList && Array.isArray(ignoredList) && ignoredList.length > 0) {
      ignoredList.forEach((ignored) => {
        if (Array.isArray(ignored.key)) {
          ignored.key.forEach((k: any) => ignoredKeys.add(k));
        } else {
          ignoredKeys.add(ignored.key);
        }
      });
    }

    // Group fields that should be counted together

    for (const cfg of configList) {
      // Skip if this configuration is in the ignored list
      if (ignoredList && Array.isArray(ignoredList) && ignoredList.length > 0) {
        const shouldIgnore = Array.isArray(cfg.key)
          ? cfg.key.some((k: any) => ignoredKeys.has(k))
          : ignoredKeys.has(cfg.key);
        if (shouldIgnore) continue;
      }

      const keys = Array.isArray(cfg.key) ? cfg.key : [cfg.key];
      // Helper to check if a single field is attempted
      const isFieldAttempted = (key: any, type: any) => {
        // Helper function to check if a value matches the filter criteria
        const matchesFilterValue = (itemValue: any, filterValue: any) => {
          if (Array.isArray(filterValue)) {
            return filterValue.includes(itemValue);
          }
          return itemValue === filterValue;
        };

        // Handle case where data is an array
        if (isDataArray) {
          if (cfg.filterProperty && cfg.filterValue) {
            return data.some((item) =>
              matchesFilterValue(item?.[cfg.filterProperty], cfg.filterValue)
            );
          }
          return data.length > 0;
        }

        const value = data[key];
        switch (type) {
          case 'boolean':
            return value === true || value === false;
          case 'boolean-true':
            return value === true;
          case 'array':
            if (cfg.filterProperty && cfg.filterValue) {
              return (
                Array.isArray(value) &&
                value.some((item) =>
                  matchesFilterValue(
                    item?.[cfg.filterProperty],
                    cfg.filterValue
                  )
                )
              );
            }
            return Array.isArray(value) && value.length > 0;
          case 'string':
            return typeof value === 'string' && value.trim().length > 0;
          case 'string-numeric':
            if (typeof value === 'string' && value.trim().length > 0) {
              const cleanedValue = value.trim().replace(/,/g, '');
              const numValue = Number(cleanedValue);
              return !isNaN(numValue) && numValue > 0;
            }
            return false;
          case 'object':
            if (!value || typeof value !== 'object' || Array.isArray(value)) {
              return false;
            }
            // Check if object has at least one non-null, non-undefined, non-empty value
            return Object.values(value).some((val) => {
              if (val === null || val === undefined) return false;
              if (typeof val === 'string') return val.trim().length > 0;
              if (Array.isArray(val)) return val.length > 0;
              if (typeof val === 'object') return Object.keys(val).length > 0;
              return true; // for numbers, booleans, etc.
            });
          default:
            return false;
        }
      };
      // ✅ Handle nested type explicitly
      if (cfg.type === 'nested' && typeof cfg.key === 'string') {
        // Skip nested type when data is an array
        if (isDataArray) {
          continue;
        }
        const parentVal = data[cfg.key];
        if (parentVal && typeof parentVal === 'object' && cfg.nestedKey) {
          const nestedVal = parentVal[cfg.nestedKey];
          if (
            (Array.isArray(nestedVal) && nestedVal.length > 0) ||
            (typeof nestedVal === 'string' && nestedVal.trim().length > 0) ||
            (nestedVal &&
              typeof nestedVal === 'object' &&
              Object.keys(nestedVal).length > 0)
          ) {
            attempted++;
          }
        }
        continue;
      }
      // ✅ Handle array of keys (grouped keys - any key being attempted counts as one)
      if (Array.isArray(cfg.key)) {
        // Skip grouped keys when data is an array
        if (isDataArray) {
          continue;
        }
        const isAnyAttempted = keys.some((k: any) => {
          const value = data[k];
          // For boolean type, specifically check if any key is true
          if (cfg.type === 'boolean') {
            return value === true;
          }
          // For other types, use normal field validation
          return isFieldAttempted(k, cfg.type);
        });
        if (isAnyAttempted) attempted++;
        continue;
      }
      // ✅ Handle normal (non-nested, non-grouped) fields
      const key = cfg.key;
      if (isFieldAttempted(key, cfg.type)) attempted++;
    }
    return attempted;
  }
}
