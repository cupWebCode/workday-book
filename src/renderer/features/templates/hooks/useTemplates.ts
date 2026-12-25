// List of templates and all actions on it: add, edit, delete, delete all
import { useCallback, useEffect, useState } from 'react';
import type { Template } from '../../../shared/api/types';

/** The row that is open for editing: a template id, 'new' for the row that is being added, or none */
export type EditingRow = number | 'new' | null;

export function useTemplates() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loaded, setLoaded] = useState(false); // false until the first answer: no "empty" flash
  const [editing, setEditing] = useState<EditingRow>(null);

  const reload = useCallback(async () => {
    setTemplates(await window.api.listTemplates());
    setLoaded(true);
  }, []);

  useEffect(() => { reload(); }, [reload]);

  /** Save the open row: a new template or changes of an existing one */
  async function save(text: string) {
    if (editing === 'new') await window.api.addTemplate(text);
    else if (editing !== null) await window.api.updateTemplate(editing, text);
    setEditing(null);
    await reload();
  }

  /** main asks for a confirmation and returns false after Cancel */
  async function remove(id: number) {
    if (!await window.api.deleteTemplate(id)) return;
    if (editing === id) setEditing(null);
    await reload();
  }

  async function removeAll() {
    if (!await window.api.deleteAllTemplates()) return;
    setEditing(null);
    await reload();
  }

  return {
    templates, loaded, editing,
    startAdd: () => setEditing('new'),
    startEdit: (id: number) => setEditing(id),
    cancelEdit: () => setEditing(null),
    save, remove, removeAll,
  };
}
