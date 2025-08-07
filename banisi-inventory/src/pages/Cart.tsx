import React, { useState } from 'react';
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonButton,
  IonIcon,
  IonButtons,
  IonBackButton,
  IonImg,
  IonItem,
  IonLabel,
  IonInput,
  IonList,
  IonItemSliding,
  IonItemOptions,
  IonItemOption,
  IonBadge,
  IonChip,
  IonAlert,
  IonToast,
  IonGrid,
  IonRow,
  IonCol,
  IonCheckbox,
} from '@ionic/react';
import {
  cart,
  addOutline,
  removeOutline,
  trashOutline,
  cardOutline,
  checkmarkCircleOutline,
  storefront,
  cartOutline,
} from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  removeFromCart,
  updateCartQuantity,
  clearCart,
  CartItem,
} from '../store/slices/productsSlice';

const Cart: React.FC = () => {
  const history = useHistory();
  const dispatch = useAppDispatch();
  
  const [showClearAlert, setShowClearAlert] = useState(false);
  const [showCheckoutAlert, setShowCheckoutAlert] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  const { cart } = useAppSelector((state) => state.products);
  const { user } = useAppSelector((state) => state.auth);

  const handleRemoveItem = (productId: number, supplierId: number) => {
    dispatch(removeFromCart({ productId, supplierId }));
  };

  const handleUpdateQuantity = (productId: number, supplierId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      handleRemoveItem(productId, supplierId);
      return;
    }

    const item = cart.find(item => 
      item.product.id === productId && item.supplier.supplierId === supplierId
    );

    if (item && newQuantity <= item.supplier.stock) {
      dispatch(updateCartQuantity({ productId, supplierId, quantity: newQuantity }));
    }
  };

  const handleClearCart = () => {
    dispatch(clearCart());
    setShowClearAlert(false);
  };

  const handleCheckout = () => {
    // Simular proceso de compra
    setShowCheckoutAlert(false);
    setShowSuccessToast(true);
    
    // Limpiar carrito después de la compra
    setTimeout(() => {
      dispatch(clearCart());
    }, 2000);
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + (item.supplier.price * item.quantity), 0);
  };

  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const getItemKey = (item: CartItem) => {
    return `${item.product.id}-${item.supplier.supplierId}`;
  };

  const handleSelectItem = (itemKey: string, checked: boolean) => {
    if (checked) {
      setSelectedItems([...selectedItems, itemKey]);
    } else {
      setSelectedItems(selectedItems.filter(key => key !== itemKey));
    }
  };

  const getSelectedTotal = () => {
    return cart.reduce((total, item) => {
      const itemKey = getItemKey(item);
      if (selectedItems.includes(itemKey)) {
        return total + (item.supplier.price * item.quantity);
      }
      return total;
    }, 0);
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="tertiary">
          <IonButtons slot="start">
            <IonBackButton defaultHref="/products" />
          </IonButtons>
          <IonTitle>
            <IonIcon icon={cart} style={{ marginRight: '0.5rem' }} />
            Carrito de Compras
          </IonTitle>
          {cart.length > 0 && (
            <IonButtons slot="end">
              <IonButton fill="clear" onClick={() => setShowClearAlert(true)}>
                <IonIcon icon={trashOutline} />
              </IonButton>
            </IonButtons>
          )}
        </IonToolbar>
      </IonHeader>

      <IonContent>
        {cart.length === 0 ? (
          /* Estado vacío */
          <div style={{ 
            textAlign: 'center', 
            padding: '3rem 2rem',
            color: 'var(--ion-color-medium)'
          }}>
            <IonIcon 
              icon={cartOutline} 
              style={{ 
                fontSize: '6rem', 
                marginBottom: '2rem',
                color: 'var(--ion-color-light)'
              }} 
            />
            <h2>Tu carrito está vacío</h2>
            <p>
              Explora nuestro catálogo y agrega productos a tu carrito.
              <br />
              ¡Encuentra las mejores ofertas de diferentes proveedores!
            </p>
            <IonButton 
              fill="solid" 
              onClick={() => history.push('/products')}
              style={{ marginTop: '1rem' }}
            >
              <IonIcon icon={storefront} slot="start" />
              Explorar Productos
            </IonButton>
          </div>
        ) : (
          /* Carrito con productos */
          <div>
            {/* Header del carrito */}
            <div style={{ 
              background: 'var(--ion-color-tertiary)',
              color: 'white',
              padding: '1rem'
            }}>
              <h3 style={{ margin: 0, textAlign: 'center' }}>
                {getTotalItems()} artículo{getTotalItems() !== 1 ? 's' : ''} en tu carrito
              </h3>
              <p style={{ margin: '0.5rem 0 0 0', textAlign: 'center', opacity: 0.8 }}>
                Usuario: {user?.username || 'Comprador'}
              </p>
            </div>

            {/* Lista de productos */}
            <IonList>
              {cart.map((item) => {
                const itemKey = getItemKey(item);
                const isSelected = selectedItems.includes(itemKey);

                return (
                  <IonItemSliding key={itemKey}>
                    <IonItem>
                      <IonCheckbox
                        checked={isSelected}
                        onIonChange={(e) => handleSelectItem(itemKey, e.detail.checked)}
                        slot="start"
                        style={{ marginRight: '1rem' }}
                      />

                      <IonImg
                        src={item.product.imageUrl || 'https://via.placeholder.com/80x80?text=Sin+Imagen'}
                        alt={item.product.name}
                        style={{ 
                          width: '80px', 
                          height: '80px', 
                          objectFit: 'cover',
                          borderRadius: '8px',
                          marginRight: '1rem'
                        }}
                      />
                      
                      <IonLabel>
                        <h2>{item.product.name}</h2>
                        <p>
                          <IonChip color="primary" size="small">
                            <IonLabel>{item.supplier.supplierName || `Proveedor ${item.supplier.supplierId}`}</IonLabel>
                          </IonChip>
                        </p>
                        <p style={{ color: 'var(--ion-color-medium)' }}>
                          Lote: {item.supplier.lotNumber}
                        </p>
                        
                        <div style={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'center',
                          marginTop: '0.5rem'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <IonButton
                              fill="clear"
                              size="small"
                              onClick={() => handleUpdateQuantity(
                                item.product.id, 
                                item.supplier.supplierId, 
                                item.quantity - 1
                              )}
                            >
                              <IonIcon icon={removeOutline} />
                            </IonButton>
                            
                            <IonInput
                              type="number"
                              value={item.quantity}
                              min={1}
                              max={item.supplier.stock}
                              onIonBlur={(e) => {
                                const newQuantity = parseInt(e.detail.value!) || 1;
                                handleUpdateQuantity(item.product.id, item.supplier.supplierId, newQuantity);
                              }}
                              style={{ 
                                textAlign: 'center', 
                                maxWidth: '60px',
                                '--background': 'var(--ion-color-light)',
                                '--border-radius': '4px'
                              }}
                            />
                            
                            <IonButton
                              fill="clear"
                              size="small"
                              onClick={() => handleUpdateQuantity(
                                item.product.id, 
                                item.supplier.supplierId, 
                                item.quantity + 1
                              )}
                              disabled={item.quantity >= item.supplier.stock}
                            >
                              <IonIcon icon={addOutline} />
                            </IonButton>
                          </div>
                          
                          <div style={{ textAlign: 'right' }}>
                            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--ion-color-medium)' }}>
                              ${item.supplier.price.toFixed(2)} c/u
                            </p>
                            <h3 style={{ margin: 0, color: 'var(--ion-color-primary)' }}>
                              ${(item.supplier.price * item.quantity).toFixed(2)}
                            </h3>
                          </div>
                        </div>

                        {item.quantity >= item.supplier.stock && (
                          <IonBadge color="warning" style={{ marginTop: '0.5rem' }}>
                            Stock máximo alcanzado
                          </IonBadge>
                        )}
                      </IonLabel>
                    </IonItem>

                    <IonItemOptions side="end">
                      <IonItemOption 
                        color="danger"
                        onClick={() => handleRemoveItem(item.product.id, item.supplier.supplierId)}
                      >
                        <IonIcon icon={trashOutline} />
                      </IonItemOption>
                    </IonItemOptions>
                  </IonItemSliding>
                );
              })}
            </IonList>

            {/* Resumen del carrito */}
            <IonCard style={{ margin: '1rem' }}>
              <IonCardHeader>
                <IonCardTitle>Resumen de Compra</IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                <IonGrid>
                  <IonRow>
                    <IonCol>
                      <IonItem lines="none">
                        <IonLabel>
                          <h3>Artículos ({getTotalItems()})</h3>
                        </IonLabel>
                        <IonLabel slot="end">
                          <h3>${getCartTotal().toFixed(2)}</h3>
                        </IonLabel>
                      </IonItem>
                    </IonCol>
                  </IonRow>
                  
                  <IonRow>
                    <IonCol>
                      <IonItem lines="none">
                        <IonLabel>
                          <h3>Envío</h3>
                        </IonLabel>
                        <IonLabel slot="end">
                          <h3 style={{ color: 'var(--ion-color-success)' }}>Gratis</h3>
                        </IonLabel>
                      </IonItem>
                    </IonCol>
                  </IonRow>

                  <hr style={{ margin: '1rem 0' }} />

                  <IonRow>
                    <IonCol>
                      <IonItem lines="none">
                        <IonLabel>
                          <h2><strong>Total</strong></h2>
                        </IonLabel>
                        <IonLabel slot="end">
                          <h2 style={{ color: 'var(--ion-color-primary)' }}>
                            <strong>${getCartTotal().toFixed(2)}</strong>
                          </h2>
                        </IonLabel>
                      </IonItem>
                    </IonCol>
                  </IonRow>
                </IonGrid>

                <IonButton
                  expand="block"
                  size="large"
                  onClick={() => setShowCheckoutAlert(true)}
                  style={{ marginTop: '1rem' }}
                >
                  <IonIcon icon={cardOutline} slot="start" />
                  Proceder al Pago
                </IonButton>

                <IonButton
                  expand="block"
                  fill="outline"
                  onClick={() => history.push('/products')}
                  style={{ marginTop: '0.5rem' }}
                >
                  Continuar Comprando
                </IonButton>
              </IonCardContent>
            </IonCard>
          </div>
        )}

        {/* Alert para limpiar carrito */}
        <IonAlert
          isOpen={showClearAlert}
          onDidDismiss={() => setShowClearAlert(false)}
          header="Limpiar Carrito"
          message="¿Estás seguro de que quieres eliminar todos los productos del carrito?"
          buttons={[
            {
              text: 'Cancelar',
              role: 'cancel',
            },
            {
              text: 'Limpiar',
              handler: handleClearCart,
            },
          ]}
        />

        {/* Alert para checkout */}
        <IonAlert
          isOpen={showCheckoutAlert}
          onDidDismiss={() => setShowCheckoutAlert(false)}
          header="Confirmar Compra"
          message={`¿Proceder con la compra de ${getTotalItems()} artículo(s) por un total de $${getCartTotal().toFixed(2)}?`}
          buttons={[
            {
              text: 'Cancelar',
              role: 'cancel',
            },
            {
              text: 'Confirmar',
              handler: handleCheckout,
            },
          ]}
        />

        {/* Toast de éxito */}
        <IonToast
          isOpen={showSuccessToast}
          onDidDismiss={() => setShowSuccessToast(false)}
          message="¡Compra realizada exitosamente! Gracias por tu compra."
          duration={3000}
          color="success"
          icon={checkmarkCircleOutline}
        />
      </IonContent>
    </IonPage>
  );
};

export default Cart;