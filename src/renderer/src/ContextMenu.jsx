import React, { useEffect, useState } from "react";
import { Card, List, ListItem, ListItemPrefix } from "@material-tailwind/react";
import { WrenchIcon, TrashIcon } from "@heroicons/react/24/solid";

export function useContextMenu(eventOnClick) {
  const [position, setPosition] = useState(null);

  useEffect(() => {
    if (eventOnClick && eventOnClick.type !== "contextmenu") {
      setPosition(null);
    }
  }, [eventOnClick]);

  const showContextMenu = (event) => {
    event.preventDefault();
    setPosition({ x: event.pageX, y: event.pageY });
  };

  return { position, showContextMenu };
}

export default function ContextMenu({ position, onRename, onDelete, children }) {
  if (!position) return null;

  return (
    <Card style={{ top: position.y, left: position.x, position: "absolute" }}>
      <List>
        {children}
        <ListItem onClick={onRename}>
          <ListItemPrefix>
            <WrenchIcon className="h-5 w-5" />
          </ListItemPrefix>
          Rename
        </ListItem>
        <ListItem onClick={onDelete}>
          <ListItemPrefix>
            <TrashIcon className="h-5 w-5" />
          </ListItemPrefix>
          Delete
        </ListItem>
      </List>
    </Card>
  );
}
