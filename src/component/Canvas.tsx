import React, { useState } from "react";
import { useDrop } from "react-dnd";
import type { DropTargetMonitor } from "react-dnd";
import styled from "styled-components";
import ElementProperties from "./ElementProperties";
import type { Theme } from "../App";

interface CanvasElement {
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

interface CanvasProps {
  selectedTheme: Theme | null;
}

const Canvas: React.FC<CanvasProps> = ({ selectedTheme }) => {
  const [elements, setElements] = useState<CanvasElement[]>([]);
  const [selectedElement, setSelectedElement] = useState<CanvasElement | null>(
    null
  );

  const [{ isOver }, drop] = useDrop({
    accept: "element",
    drop: (
      item: { type: string; content: string },
      monitor: DropTargetMonitor
    ) => {
      const offset = monitor.getClientOffset();
      if (offset) {
        setElements((prev) => [
          ...prev,
          {
            id: `${item.type}-${Date.now()}`,
            type: item.type,
            content: item.content,
            x: offset.x - 100, // Adjust for canvas offset
            y: offset.y - 100,
          },
        ]);
      }
    },
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
    }),
  });

  const handleUpdateElement = (id: string, updates: Partial<CanvasElement>) => {
    setElements((prev) =>
      prev.map((el) => (el.id === id ? { ...el, ...updates } : el))
    );
  };

  return (
    <CanvasWrapper>
      <CanvasContainer
        ref={drop}
        isOver={isOver}
        background={selectedTheme?.background}
      >
        {elements.map((element) => (
          <Element
            key={element.id}
            style={{
              position: "absolute",
              left: element.x,
              top: element.y,
              color: element.style?.color,
              fontSize: element.style?.fontSize,
            }}
            onClick={() => setSelectedElement(element)}
          >
            {element.content}
          </Element>
        ))}
      </CanvasContainer>
      <ElementProperties
        selectedElement={selectedElement}
        onUpdate={handleUpdateElement}
      />
    </CanvasWrapper>
  );
};

const CanvasWrapper = styled.div`
  flex: 1;
  display: flex;
`;

const CanvasContainer = styled.div<{ isOver: boolean; background?: string }>`
  flex: 1;
  height: 100vh;
  background: ${(props) =>
    props.isOver ? "#e0e0e0" : props.background || "#fff"};
  border: 1px solid #ccc;
  position: relative;
`;

const Element = styled.div`
  padding: 10px;
  background: #f0f0f0;
  border: 1px solid #999;
  border-radius: 5px;
  cursor: pointer;
`;

export default Canvas;
