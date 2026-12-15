import { useState, useEffect } from "react";
import { Icon } from "@/components/ui/icons";
import Modal from "@/components/common/Modal";
import { Button } from "@/components/ui/Button";

interface WhatsAppShareModalProps {
  open: boolean;
  text: string;
  onClose: () => void;
}

export default function WhatsAppShareModal({ open, text, onClose }: WhatsAppShareModalProps) {
  const [value, setValue] = useState(text);

  useEffect(() => {
    setValue(text);
  }, [text]);

  const waUrl = `https://wa.me/?text=${encodeURIComponent(value)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // fallback
    }
  };

  return (
    <Modal
      open={open}
      title="Share on WhatsApp"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={handleCopy}>
            Copy
          </Button>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
          >
            <Icon name="externalLink" size={16} /> Open WhatsApp
          </a>
        </>
      }
    >
      <textarea
        className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        rows={8}
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
    </Modal>
  );
}