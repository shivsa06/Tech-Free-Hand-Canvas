import React from "react";
import { useDrag } from "react-dnd";
import type { DragSourceMonitor } from "react-dnd";
import styled from "styled-components";

interface DraggableElementProps {
  type: string;
  content: string;
}

const DraggableElement: React.FC<DraggableElementProps> = ({
  type,
  content,
}) => {
  const [{ isDragging }, drag] = useDrag({
    type: "element",
    item: { type, content },
    collect: (monitor: DragSourceMonitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  });

  return (
    <ElementContainer ref={drag} isDragging={isDragging}>
      {content}
    </ElementContainer>
  );
};

const ElementContainer = styled.div<{ isDragging: boolean }>`
  padding: 10px;
  background: #fff;
  border: 1px solid #ccc;
  margin: 5px;
  cursor: move;
  opacity: ${(props) => (props.isDragging ? 0.5 : 1)};
`;

export default DraggableElement;
