import React, { useEffect, useState } from 'react';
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
  IonSelect,
  IonSelectOption,
  IonBadge,
  IonChip,
  IonSpinner,
  IonToast,
  IonGrid,
  IonRow,
  IonCol,
  IonRange,
  IonAlert,
} from '@ionic/react';
import {
  cartOutline,
  heart,
  heartOutline,
  checkmarkCircle,
  warningOutline,
  closeCircle,
  storefront,
  cube,
} from 'ionicons/icons';
import { useParams, useHistory } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  fetchProductById,
  addToCart,
  addToFavorites,
  removeFromFavorites,
  ProductSupplier,
} from '../store/slices/productsSlice';

interface ProductDetailParams {
  id: string;
}

const ProductDetail: React.FC = () => {
  const { id } = useParams<ProductDetailParams>();
  const history = useHistory();
  const dispatch = useAppDispatch();

  const [selectedSupplier, setSelectedSupplier] = useState<ProductSupplier | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastColor, setToastColor] = useState<'success' | 'warning' | 'danger'>('success');
  const [showConfirmAlert, setShowConfirmAlert] = useState(false);

  const {
    selectedProduct: product,
    isLoading,
    error,
    favorites,
  } = useAppSelector((state) => state.products);

  useEffect(() => {
    if (id) {
      dispatch(fetchProductById(parseInt(id)));
    }
  }, [dispatch, id]);

  useEffect(() => {
    if (product && product.productSuppliers && product.productSuppliers.length > 0) {
      // Seleccionar el proveedor con mejor precio por defecto
      const bestSupplier = product.productSuppliers.reduce((best, current) =>
        current.price < best.price ? current : best
      );
      setSelectedSupplier(bestSupplier);
    }
  }, [product]);

  const isFavorite = product ? favorites.some(fav => fav.id === product.id) : false;

  const handleToggleFavorite = () => {
    if (!product) return;

    if (isFavorite) {
      dispatch(removeFromFavorites(product.id));
      showToastMessage('Eliminado de favoritos', 'warning');
    } else {
      dispatch(addToFavorites(product));
      showToastMessage('Agregado a favoritos', 'success');
    }
  };

  const handleAddToCart = () => {
    if (!product || !selectedSupplier) return;

    if (quantity > selectedSupplier.stock) {
      showToastMessage(`Stock insuficiente. Solo hay ${selectedSupplier.stock} disponibles`, 'danger');
      return;
    }

    setShowConfirmAlert(true);
  };

  const confirmAddToCart = () => {
    if (product && selectedSupplier) {
      dispatch(addToCart({
        product,
        supplier: selectedSupplier,
        quantity,
      }));

      showToastMessage(`${quantity} producto(s) agregado(s) al carrito`, 'success');
      setShowConfirmAlert(false);
    }
  };

  const showToastMessage = (message: string, color: 'success' | 'warning' | 'danger') => {
    setToastMessage(message);
    setToastColor(color);
    setShowToast(true);
  };

  const getProviderStatusIcon = (supplier: ProductSupplier) => {
    if (supplier.stock === 0) return closeCircle;
    if (supplier.stock < 5) return warningOutline;
    return checkmarkCircle;
  };

  const getProviderStatusColor = (supplier: ProductSupplier) => {
    if (supplier.stock === 0) return 'danger';
    if (supplier.stock < 5) return 'warning';
    return 'success';
  };

  if (isLoading) {
    return (
      <IonPage>
        <IonHeader>
          <IonToolbar>
            <IonButtons slot="start">
              <IonBackButton defaultHref="/products" />
            </IonButtons>
            <IonTitle>Cargando...</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonContent className="ion-padding">
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <IonSpinner name="crescent" />
            <p>Cargando producto...</p>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  if (error || !product) {
    return (
      <IonPage>
        <IonHeader>
          <IonToolbar>
            <IonButtons slot="start">
              <IonBackButton defaultHref="/products" />
            </IonButtons>
            <IonTitle>Error</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonContent className="ion-padding">
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <IonIcon icon={warningOutline} style={{ fontSize: '4rem', color: 'var(--ion-color-danger)' }} />
            <h2>Producto no encontrado</h2>
            <p>{error || 'El producto solicitado no existe'}</p>
            <IonButton fill="clear" onClick={() => history.goBack()}>
              Volver
            </IonButton>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/products" />
          </IonButtons>
          <IonTitle>{product.name}</IonTitle>
          <IonButtons slot="end">
            <IonButton fill="clear" onClick={handleToggleFavorite}>
              <IonIcon 
                icon={isFavorite ? heart : heartOutline} 
                color={isFavorite ? 'danger' : undefined}
              />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        {/* Imagen del producto */}
        <IonImg
          src={product.imageUrl || 'https://via.placeholder.com/300x200?text=Sin+Imagen'}
          alt={product.name}
          style={{ height: '300px', objectFit: 'cover' }}
        />

        <div className="ion-padding">
          {/* Información básica */}
          <IonCard>
            <IonCardHeader>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <IonCardTitle>{product.name}</IonCardTitle>
                <IonChip color="secondary">
                  <IonLabel>{product.category}</IonLabel>
                </IonChip>
              </div>
            </IonCardHeader>
            <IonCardContent>
              <p>{product.description}</p>
            </IonCardContent>
          </IonCard>

          {/* Proveedores disponibles */}
          <IonCard>
            <IonCardHeader>
              <IonCardTitle>
                <IonIcon icon={storefront} style={{ marginRight: '0.5rem' }} />
                Proveedores Disponibles
              </IonCardTitle>
            </IonCardHeader>
            <IonCardContent>
              <IonGrid>
                <IonRow>
                  {product.productSuppliers && product.productSuppliers.map((supplier) => (
                    <IonCol size="12" sizeMd="6" key={supplier.supplierId}>
                      <IonCard 
                        button 
                        onClick={() => setSelectedSupplier(supplier)}
                        color={selectedSupplier?.supplierId === supplier.supplierId ? 'primary' : undefined}
                        style={{ 
                          border: selectedSupplier?.supplierId === supplier.supplierId ? 
                            '2px solid var(--ion-color-primary)' : '1px solid var(--ion-color-light-shade)'
                        }}
                      >
                        <IonCardContent>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                              <h3 style={{ margin: 0, fontSize: '1.1rem' }}>
                                {supplier.supplierName || `Proveedor ${supplier.supplierId}`}
                              </h3>
                              <p style={{ margin: '0.25rem 0', color: 'var(--ion-color-medium)' }}>
                                Lote: {supplier.lotNumber}
                              </p>
                            </div>
                            <IonIcon
                              icon={getProviderStatusIcon(supplier)}
                              color={getProviderStatusColor(supplier)}
                              style={{ fontSize: '1.5rem' }}
                            />
                          </div>
                          
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
                            <div>
                              <h2 style={{ margin: 0, color: 'var(--ion-color-primary)' }}>
                                ${supplier.price.toFixed(2)}
                              </h2>
                            </div>
                            <IonBadge color={getProviderStatusColor(supplier)}>
                              {supplier.stock} disponibles
                            </IonBadge>
                          </div>
                        </IonCardContent>
                      </IonCard>
                    </IonCol>
                  ))}
                </IonRow>
              </IonGrid>
            </IonCardContent>
          </IonCard>

          {/* Selección de cantidad y compra */}
          {selectedSupplier && (
            <IonCard>
              <IonCardHeader>
                <IonCardTitle>
                  <IonIcon icon={cartOutline} style={{ marginRight: '0.5rem' }} />
                  Agregar al Carrito
                </IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                <div style={{ marginBottom: '1rem' }}>
                  <IonLabel>
                    <h3>Proveedor Seleccionado: {selectedSupplier.supplierName || `Proveedor ${selectedSupplier.supplierId}`}</h3>
                    <p>Precio: ${selectedSupplier.price.toFixed(2)} c/u</p>
                    <p>Disponible: {selectedSupplier.stock} unidades</p>
                  </IonLabel>
                </div>

                <IonItem>
                  <IonLabel>
                    <h3>Cantidad</h3>
                    <p>Total: ${(selectedSupplier.price * quantity).toFixed(2)}</p>
                  </IonLabel>
                  <IonInput
                    type="number"
                    value={quantity}
                    min={1}
                    max={selectedSupplier.stock}
                    onIonInput={(e) => setQuantity(parseInt(e.detail.value!) || 1)}
                    slot="end"
                    style={{ textAlign: 'right', maxWidth: '80px' }}
                  />
                </IonItem>

                <IonRange
                  min={1}
                  max={selectedSupplier.stock}
                  value={quantity}
                  onIonInput={(e) => setQuantity(e.detail.value as number)}
                  pin={true}
                  style={{ marginTop: '1rem' }}
                />

                <IonButton
                  expand="block"
                  size="large"
                  onClick={handleAddToCart}
                  disabled={selectedSupplier.stock === 0 || quantity > selectedSupplier.stock}
                  style={{ marginTop: '1rem' }}
                >
                  <IonIcon icon={cartOutline} slot="start" />
                  Agregar al Carrito
                </IonButton>

                {selectedSupplier.stock === 0 && (
                  <p style={{ 
                    textAlign: 'center', 
                    color: 'var(--ion-color-danger)', 
                    marginTop: '0.5rem' 
                  }}>
                    Este proveedor no tiene stock disponible
                  </p>
                )}
              </IonCardContent>
            </IonCard>
          )}

          {/* Información adicional */}
          <IonCard>
            <IonCardHeader>
              <IonCardTitle>
                <IonIcon icon={cube} style={{ marginRight: '0.5rem' }} />
                Información del Producto
              </IonCardTitle>
            </IonCardHeader>
            <IonCardContent>
              <IonItem>
                <IonLabel>
                  <h3>SKU</h3>
                  <p>{product.sku}</p>
                </IonLabel>
              </IonItem>

              <IonItem>
                <IonLabel>
                  <h3>Marca</h3>
                  <p>{product.brand}</p>
                </IonLabel>
              </IonItem>
              
              <IonItem>
                <IonLabel>
                  <h3>Categoría</h3>
                  <p>{product.category}</p>
                </IonLabel>
              </IonItem>
              
              <IonItem>
                <IonLabel>
                  <h3>Fecha de creación</h3>
                  <p>{new Date(product.createdAt).toLocaleDateString()}</p>
                </IonLabel>
              </IonItem>

              <IonItem>
                <IonLabel>
                  <h3>Proveedores disponibles</h3>
                  <p>{product.productSuppliers?.length || 0} proveedores</p>
                </IonLabel>
              </IonItem>

              <IonItem>
                <IonLabel>
                  <h3>Stock total</h3>
                  <p>{product.productSuppliers?.reduce((total, p) => total + p.stock, 0) || 0} unidades</p>
                </IonLabel>
              </IonItem>
            </IonCardContent>
          </IonCard>
        </div>

        {/* Alert de confirmación */}
        <IonAlert
          isOpen={showConfirmAlert}
          onDidDismiss={() => setShowConfirmAlert(false)}
          header="Confirmar Compra"
          message={`¿Agregar ${quantity} ${product.name} de ${selectedSupplier?.supplierName || 'Proveedor'} al carrito?`}
          buttons={[
            {
              text: 'Cancelar',
              role: 'cancel',
            },
            {
              text: 'Agregar',
              handler: confirmAddToCart,
            },
          ]}
        />

        {/* Toast para notificaciones */}
        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={2000}
          color={toastColor}
        />
      </IonContent>
    </IonPage>
  );
};

export default ProductDetail;