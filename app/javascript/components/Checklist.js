import React, { useState, useEffect, useRef } from 'react';

const Checklist = ({
  taskId = 'new',
  initialItems = [],
  fieldName = 'task[checklist_items_attributes]',
  onChange
}) => {
  const [items, setItems] = useState(initialItems);
  const [showChecklist, setShowChecklist] = useState(initialItems.length > 0);
  const [draggedIndex, setDraggedIndex] = useState(null);
  const nextIdRef = useRef(1000); // For new items

  // Focus the last added item
  const lastItemRef = useRef(null);

  useEffect(() => {
    if (lastItemRef.current) {
      lastItemRef.current.focus();
    }
  }, [items.length]);

  // Notify parent of changes
  useEffect(() => {
    if (onChange) {
      onChange(items);
    }
  }, [items, onChange]);

  const addChecklist = () => {
    setShowChecklist(true);
    addNewItem();
  };

  const removeChecklist = async () => {
    if (taskId && taskId !== 'new') {
      // Delete existing items via API
      const deletePromises = items
        .filter(item => item.id && !item._destroy)
        .map(item => 
          fetch(`/tasks/${taskId}/checklist_items/${item.id}`, {
            method: 'DELETE',
            headers: {
              'X-CSRF-Token': document.querySelector('[name="csrf-token"]').content
            }
          })
        );
      
      try {
        await Promise.all(deletePromises);
      } catch (error) {
        console.error('Error deleting checklist items:', error);
      }
    }
    
    setItems([]);
    setShowChecklist(false);
  };

  const addNewItem = () => {
    const newItem = {
      id: nextIdRef.current++,
      content: '',
      completed: false,
      position: items.length,
      _isNew: true
    };
    setItems(prev => [...prev, newItem]);
  };

  const updateItem = (visibleIndex, field, value) => {
    const visibleItems = items.filter(item => !item._destroy);
    const targetItem = visibleItems[visibleIndex];
    
    const newItems = items.map(item => {
      if (item === targetItem) {
        return { ...item, [field]: value };
      }
      return item;
    });
    
    setItems(newItems);
    if (onChange) onChange(newItems);
  };

  const removeItem = (visibleIndex) => {
    const visibleItems = items.filter(item => !item._destroy);
    const targetItem = visibleItems[visibleIndex];
    
    const newItems = items.map(item => {
      if (item === targetItem) {
        return { ...item, _destroy: true };
      }
      return item;
    });
    
    setItems(newItems);
    if (onChange) onChange(newItems);
  };

  const toggleCompletion = (visibleIndex) => {
    const visibleItems = items.filter(item => !item._destroy);
    const targetItem = visibleItems[visibleIndex];
    
    updateItem(visibleIndex, 'completed', !targetItem.completed);
  };

  const handleDragStart = (e, visibleIndex) => {
    setDraggedIndex(visibleIndex);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, visibleIndex) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === visibleIndex) return;
    
    // Work with visible items only
    const visibleItems = items.filter(item => !item._destroy);
    const newVisibleItems = [...visibleItems];
    const draggedItem = newVisibleItems[draggedIndex];
    
    // Reorder visible items
    newVisibleItems.splice(draggedIndex, 1);
    newVisibleItems.splice(visibleIndex, 0, draggedItem);
    
    // Update positions for all visible items
    newVisibleItems.forEach((item, i) => {
      item.position = i;
    });
    
    // Rebuild the full items array, preserving destroyed items
    const newItems = [...items];
    let visibleItemIndex = 0;
    
    for (let i = 0; i < newItems.length; i++) {
      if (!newItems[i]._destroy) {
        newItems[i] = newVisibleItems[visibleItemIndex];
        visibleItemIndex++;
      }
    }
    
    setItems(newItems);
    setDraggedIndex(visibleIndex);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const handleKeyPress = (e, index) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addNewItem();
    }
  };

  // Filter out destroyed items for display
  const visibleItems = items.filter(item => !item._destroy);

  return (
    <div className="checklist-container" data-task-id={taskId}>
      {/* Hidden form fields for Rails */}
      {items.map((item, index) => (
        <div key={item.id || index} style={{ display: 'none' }}>
          {item.id && !item._isNew && (
            <input type="hidden" name={`task[checklist_items_attributes][${index}][id]`} value={item.id} />
          )}
          <input type="hidden" name={`task[checklist_items_attributes][${index}][content]`} value={item.content} />
          <input type="hidden" name={`task[checklist_items_attributes][${index}][completed]`} value={item.completed} />
          <input type="hidden" name={`task[checklist_items_attributes][${index}][position]`} value={item.position} />
          {item._destroy && (
            <input type="hidden" name={`task[checklist_items_attributes][${index}][_destroy]`} value="1" />
          )}
        </div>
      ))}

      {/* Header */}
      <div className="checklist-header" style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        marginBottom: '12px' 
      }}>
        <label className="form-label" style={{ margin: 0 }}>Checklist</label>
        
        {!showChecklist ? (
          <button 
            type="button" 
            onClick={addChecklist}
            style={{
              background: 'none',
              border: 'none',
              color: '#007aff',
              fontSize: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <span>☑️</span> Add Checklist
          </button>
        ) : (
          <button 
            type="button" 
            onClick={removeChecklist}
            style={{
              background: 'none',
              border: 'none',
              color: '#ff3b30',
              fontSize: '12px',
              cursor: 'pointer'
            }}
          >
            Remove Checklist
          </button>
        )}
      </div>

      {/* Checklist Items */}
      {showChecklist && (
        <div className="checklist-items">
          {visibleItems.map((item, index) => (
            <div 
              key={item.id || index}
              className="checklist-item"
              draggable
              onDragStart={(e) => handleDragStart(e, index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
              style={{
                display: 'flex',
                alignItems: 'center',
                marginBottom: '8px',
                padding: '8px',
                border: '1px solid #f0f0f0',
                borderRadius: '4px',
                backgroundColor: '#fafafa',
                opacity: draggedIndex === index ? 0.5 : 1,
                cursor: 'move'
              }}
            >
              {/* Drag Handle */}
              <div 
                style={{
                  marginRight: '8px',
                  color: '#d1d1d6',
                  userSelect: 'none',
                  fontSize: '10px'
                }}
              >
                ⋮⋮
              </div>

              {/* Checkbox */}
              <div
                onClick={() => toggleCompletion(index)}
                style={{
                  width: '16px',
                  height: '16px',
                  border: '1px solid #d1d1d6',
                  borderRadius: '50%',
                  marginRight: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '10px',
                  backgroundColor: item.completed ? '#007aff' : 'white',
                  borderColor: item.completed ? '#007aff' : '#d1d1d6',
                  color: item.completed ? 'white' : 'transparent'
                }}
              >
                {item.completed ? '✓' : ''}
              </div>

              {/* Content Input */}
              <input
                ref={index === visibleItems.length - 1 ? lastItemRef : null}
                type="text"
                value={item.content}
                onChange={(e) => updateItem(index, 'content', e.target.value)}
                onKeyPress={(e) => handleKeyPress(e, index)}
                placeholder="Add checklist item..."
                style={{
                  flex: 1,
                  border: 'none',
                  background: 'transparent',
                  fontSize: '14px',
                  textDecoration: item.completed ? 'line-through' : 'none',
                  color: item.completed ? '#86868b' : '#1d1d1f'
                }}
              />

              {/* Remove Button */}
              <button
                type="button"
                onClick={() => removeItem(index)}
                style={{
                  marginLeft: '8px',
                  background: 'none',
                  border: 'none',
                  color: '#ff3b30',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
              >
                ×
              </button>
            </div>
          ))}

          {/* Add Item Button */}
          {visibleItems.length > 0 && (
            <button
              type="button"
              onClick={addNewItem}
              style={{
                width: '100%',
                padding: '8px',
                border: '1px dashed #d1d1d6',
                borderRadius: '4px',
                background: 'transparent',
                color: '#007aff',
                cursor: 'pointer',
                fontSize: '12px'
              }}
            >
              + Add another item
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default Checklist; 