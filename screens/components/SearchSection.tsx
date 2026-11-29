import React from "react";
import { SearchBar } from "./SearchBar";

interface SearchSectionProps {
  visible: boolean;
  searchQuery: string;
  onSearchChange: (text: string) => void;
  onClose: () => void;
  placeholder?: string;
}

export const SearchSection: React.FC<SearchSectionProps> = ({
  visible,
  searchQuery,
  onSearchChange,
  onClose,
  placeholder,
}) => {
  if (!visible) return null;

  return (
    <SearchBar
      searchQuery={searchQuery}
      onSearchChange={onSearchChange}
      onClose={onClose}
      placeholder={placeholder}
    />
  );
};
