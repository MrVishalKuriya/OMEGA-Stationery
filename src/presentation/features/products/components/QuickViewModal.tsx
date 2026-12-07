import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/context/StoreContext';

/**
 * QuickViewModal now routes directly to the full-page product view (/product/:id)
 * so product details are never trapped inside a floating popup box.
 */
export const QuickViewModal: React.FC = () => {
  const { quickViewProduct, setQuickViewProduct } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (quickViewProduct) {
      const targetId = quickViewProduct.id;
      setQuickViewProduct(null);
      navigate(`/product/${targetId}`);
    }
  }, [quickViewProduct, setQuickViewProduct, navigate]);

  return null;
};

export default QuickViewModal;
