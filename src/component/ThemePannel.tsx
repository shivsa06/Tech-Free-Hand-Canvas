import React from "react";
import styled from "styled-components";

interface Theme {
  id: number;
  name: string;
  thumbnail: string;
}

interface ThemePanelProps {
  themes: Theme[];
  onThemeSelect: (theme: Theme) => void;
}

const ThemePanel: React.FC<ThemePanelProps> = ({ themes, onThemeSelect }) => {
  return (
    <PanelContainer>
      <h3>Themes</h3>
      <ThemeList>
        {themes.map((theme) => (
          <ThemeItem key={theme.id} onClick={() => onThemeSelect(theme)}>
            <img src={theme.thumbnail} alt={theme.name} width="100" />
            <p>{theme.name}</p>
          </ThemeItem>
        ))}
      </ThemeList>
    </PanelContainer>
  );
};

const PanelContainer = styled.div`
  width: 250px;
  height: 100vh;
  background: #f4f4f4;
  padding: 20px;
  border-right: 1px solid #ddd;
`;

const ThemeList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const ThemeItem = styled.div`
  cursor: pointer;
  padding: 10px;
  background: #fff;
  border: 1px solid #ccc;
  border-radius: 5px;
  text-align: center;

  &:hover {
    background: #e0e0e0;
  }
`;

export default ThemePanel;
