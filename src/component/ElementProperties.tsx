import React, { useState } from "react";
import styled from "styled-components";

interface Element {
  id: string;
  type: string;
  content: string;
  x: number;
  y: number;
  style?: {
    color?: string;
    fontSize?: string;
  };
}

interface ElementPropertiesProps {
  selectedElement: Element | null;
  onUpdate: (id: string, updates: Partial<Element>) => void;
}

const ElementProperties: React.FC<ElementPropertiesProps> = ({
  selectedElement,
  onUpdate,
}) => {
  const [content, setContent] = useState(selectedElement?.content || "");
  const [color, setColor] = useState(
    selectedElement?.style?.color || "#000000"
  );
  const [fontSize, setFontSize] = useState(
    selectedElement?.style?.fontSize || "16px"
  );

  const handleSave = () => {
    if (selectedElement) {
      onUpdate(selectedElement.id, {
        content,
        style: { color, fontSize },
      });
    }
  };

  if (!selectedElement) {
    return <PanelContainer>No element selected</PanelContainer>;
  }

  return (
    <PanelContainer>
      <h3>Element Properties</h3>
      <label>
        Content:
        <input
          type="text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      </label>
      <label>
        Color:
        <input
          type="color"
          value={color}
          onChange={(e) => setColor(e.target.value)}
        />
      </label>
      <label>
        Font Size:
        <input
          type="text"
          value={fontSize}
          onChange={(e) => setFontSize(e.target.value)}
        />
      </label>
      <button onClick={handleSave}>Save</button>
    </PanelContainer>
  );
};

const PanelContainer = styled.div`
  width: 250px;
  background: #f4f4f4;
  padding: 20px;
  border-left: 1px solid #ddd;
`;

export default ElementProperties;
