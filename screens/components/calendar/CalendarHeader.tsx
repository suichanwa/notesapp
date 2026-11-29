import React from "react";
import { Header } from "../Header";

interface CalendarHeaderProps {
  onMenuPress: () => void;
  onSearchPress: () => void;
  onFilterPress: () => void;
  hasActiveFilter?: boolean;
}

export const CalendarHeader: React.FC<CalendarHeaderProps> = ({
  onMenuPress,
  onSearchPress,
  onFilterPress,
  hasActiveFilter,
}) => {
  return (
    <Header
      title="Calendar"
      onMenuPress={onMenuPress}
      onSearchPress={onSearchPress}
      onFilterPress={onFilterPress}
      hasActiveFilter={hasActiveFilter}
    />
  );
};
