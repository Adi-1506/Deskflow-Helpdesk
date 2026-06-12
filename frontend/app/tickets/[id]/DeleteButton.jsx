"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import fetchClient from '../../lib/fetchClient';

export default function DeleteButton({ ticketId }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this ticket?')) {
      return;
    }

    setIsDeleting(true);

    try {
      await fetchClient(`/tickets/${ticketId}`, { method: 'DELETE' });

      router.refresh();
      router.push('/tickets');
    } catch (err) {
      alert(err.message);
      setIsDeleting(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="bg-red-500 hover:bg-red-600 text-white font-medium py-1.5 px-3 rounded-md transition-colors cursor-pointer text-xs mt-4 disabled:opacity-50"
    >
      {isDeleting ? 'Deleting...' : 'Delete Ticket'}
    </button>
  );
}

