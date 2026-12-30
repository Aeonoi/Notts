import React, { useEffect, useState } from "react";
import { Card, List, ListItem, ListItemPrefix } from "@material-tailwind/react";

export function useContextMenu(eventOnClick) {
  const [position, setPosition] = useState(null);

  useEffect(() => {
    if (eventOnClick && eventOnClick.type !== "contextmenu") {
      setPosition(null);
    }
  }, [eventOnClick]);

  useEffect(() => {
    if (!position) return;

    // Dismiss the previous menu before the new target handles the right-click.
    const dismiss = () => setPosition(null);
    document.addEventListener("contextmenu", dismiss, true);
    return () => document.removeEventListener("contextmenu", dismiss, true);
  }, [position]);

  const showContextMenu = (event) => {
    event.preventDefault();
    setPosition({ x: event.pageX, y: event.pageY });
  };

  return { position, showContextMenu };
}

export default function ContextMenu({ position, items }) {
  if (!position) return null;

  return (
    <Card style={{ top: position.y, left: position.x, position: "absolute" }}>
      <List>
        {items.map(({ label, icon: Icon, onClick }) => (
          <ListItem key={label} onClick={onClick}>
            <ListItemPrefix>
              <Icon className="h-5 w-5" />
            </ListItemPrefix>
            {label}
          </ListItem>
        ))}
      </List>
    </Card>
  );
}
