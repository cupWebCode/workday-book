// The list of templates (newest first) for places that offer them: the Day input and the quick entry window.
// The list is loaded when the page opens and again after addText, so a new template shows at once.
// Other pages are never open at the same time, so they cannot change the list in the meantime.
import { useCallback, useEffect, useState } from 'react';
import type { Template } from '../api/types';

export function useTemplateList() {
  const [templates, setTemplates] = useState<Template[]>([]);

  const reload = useCallback(async () => {
    setTemplates(await window.api.listTemplates());
  }, []);

  useEffect(() => { reload(); }, [reload]);

  /** Makes a template of the text. Returns false if the same text is a template already (nothing is added) */
  const addText = useCallback(async (text: string) => {
    const clean = text.trim();
    const current = await window.api.listTemplates(); // a fresh list, not the one from the last render
    if (current.some((template) => template.text === clean)) {
      setTemplates(current);
      return false;
    }
    await window.api.addTemplate(clean);
    await reload();
    return true;
  }, [reload]);

  return { templates, addText };
}
