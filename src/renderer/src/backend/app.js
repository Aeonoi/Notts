const API_BASE_URL = "http://localhost:5000/api";

const getJSON = async (path, signal) => {
  const response = await fetch(`${API_BASE_URL}${path}`, { signal });
  if (!response.ok) {
    throw new Error(`GET ${path} failed with status ${response.status}`);
  }
  return response.json();
};

export const getNotes = async (folderId, signal) => {
  if (folderId === "") return getJSON("/markdown", signal);

  const ids = await getJSON(`/folder/${folderId}/notes`, signal);
  // The folder stores IDs in display order, but requests can finish in any order.
  const notes = await Promise.all(
    ids.map(async (id) => {
      try {
        return await getJSON(`/markdown/${id}`, signal);
      } catch (error) {
        if (signal?.aborted) throw error;
        console.error("Error loading note:", error);
        return null;
      }
    }),
  );

  // A deleted note can still be referenced by a folder and return JSON null.
  return notes.filter((note) => note !== null);
};

export const createMarkdownFile = async (filename) => {
  const response = await fetch(`${API_BASE_URL}/markdown`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title: filename,
      content: "",
      createdAt: new Date(),
      updatedAt: new Date(),
      folderIds: [],
    }),
  });
};

export const deleteMarkdownFile = async (fileId) => {
  // delete the note
  await fetch(`${API_BASE_URL}/markdown/${fileId}`, {
    method: "DELETE",
  });
};

export const updateMarkdownFile = async (noteId, newContent) => {
  const response = await fetch(`${API_BASE_URL}/markdown/${noteId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: newContent,
  });
};

//////////////////////////////////////
// Folder                           //
//////////////////////////////////////

export const updateFolder = async (folderId, newContent) => {
  const response = await fetch(`${API_BASE_URL}/folder/${folderId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: newContent,
  });
};

export const createNoteFolder = async (folderName) => {
  const response = await fetch(`${API_BASE_URL}/folder`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: folderName,
    }),
  });
};

export const deleteNoteFolder = async (folderId) => {
  const response = await fetch(`${API_BASE_URL}/folder/${folderId}`, {
    method: "DELETE",
  });
};
