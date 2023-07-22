import { atom, createStore } from 'jotai';
import { user } from '@api';
// import type { IInvoice } from '@/components/Modals/Invoice';
export const store = createStore();

export const userAtom = atom<STORE.UserInfo>(null);
export const proAtom = atom<STORE.ProInfo>(null);

store.set(userAtom, null);
store.set(proAtom, null);

// export const handleSaveUserInfo = atom(null, (_, set, info: STORE.UserInfo) => {

//   set(shopAtom, shopInfo);
// });

/**
 * 获取用户信息
 */
// export const handleGetUserInfo = atom(null, (_, set) => {
//   user.getUserInfo().then((res) => {
//     const { data, code } = res;
//     if (code === 0) {
//       set(userAtom, data);
//     }
//   });
// });

/*
export const totalPrice = atom((get) =>
  get(cartAtom).reduce((total, value) => {
    const current = Big(value.sku.price).times(Big(value.quantity));
    if (current) {
      return Big(total).plus(current).toFixed();
    }
    return Big(total).toFixed();
  }, Big(0).toFixed()),
);

export const handleQuantityChangeCartAtom = atom(
  (get) => get(cartAtom),
  (get, set, update: STORE.CartQuantityChangeProps) => {
    if (get(cartAtom)) {
      set(cartAtom, (prev) => {
        prev[update.index].quantity = update.value;
        return [...prev];
      });
    }
  },
);

export const handleRemoveItemFromCart = atom(
  (get) => get(cartAtom),
  (get, set, update: number) => {
    if (get(cartAtom)) {
      set(cartAtom, (prev) => {
        prev.splice(update, 1);
        return [...prev];
      });
    }
  },
);

export const handleAddSkuToCart = atom(
  (get) => get(cartAtom),
  (get, set, update: STORE.CartItem) => {
    const isExists = get(cartAtom).find((sku) => sku.sku.id === update.sku.id);
    if (isExists) {
      set(cartAtom, (prev) => {
        prev.forEach((sku) => {
          if (sku.sku.id === update.sku.id) {
            sku.quantity += update.quantity;
          }
        });
        return [...prev];
      });
    } else {
      set(cartAtom, (prev) => {
        prev.push(update);
        return [...prev];
      });
    }
  },
);

export const updateCartSelectedSkuids = atom(
  null,
  (_, set, update: number[]) => {
    set(cartSelectedSkuids, update);
  }
);
*/

/**
 * 获取店铺信息
 */
/*
export const handleGetShopInfo = atom(null, (_, set, shopId: number) => {
  shop.queryById(shopId).then((resp) => {
    const {
      data: { id, shopAddress, shopName, companyName },
    } = resp;
    const shopInfo = {
      id,
      shopName,
      address: shopAddress,
      companyName,
    };
    set(shopAtom, shopInfo);
  });
});
*/

/**
 * 获取店铺信息
 */
/*
export const handleUpdateShopInfo = atom(
  null,
  (_, set, update: API.ShopInfoResp) => {
    const info: STORE.ShopInfo = {
      id: update.id,
      shopName: update.shopName,
      address: update.shopAddress,
      companyName: update.companyName,
    };
    set(shopAtom, info);
  },
);
*/

/**
 * 查询后端接口获取购物车列表，更新cartAtom
 */
/*
export const handleQueryCart = atom(null, (_, set) => {
  cart.query().then((resp) => {
    const { data = [] } = resp || {};
    const flushResp = data.map((skuInfo) => {
      return {
        quantity: skuInfo.quantity,
        sku: skuInfo,
      };
    });

    set(cartAtom, flushResp);
    const toCalCartTotalPriceParams = data.map((sku) => ({
      skuId: sku.skuId,
      quantity: sku.quantity,
    }));
    if (toCalCartTotalPriceParams.length) {
      // 当购物车中有商品，去查一下商品的总价格
      cart.getTotalPriceByList(toCalCartTotalPriceParams).then((resp) => {
        if (resp?.code === 0) {
          const { totalPrice } = resp.data;
          set(cartTotalPriceAtom, totalPrice);
        }
      });
    }
  });
});

const queryInvoiceList: () => Promise<STORE.InvoiceItem[]> = () => {
  return new Promise((resolve, _) => {
    invoice
      .queryAll({ current: 1, pageSize: 50 })
      .then((resp) => {
        const { data: { list = [] } = {} } = resp || {};

        resolve(list);
      })
      .catch((err) => {
        console.log(err);
        resolve([]);
      });
  });
};
*/

/**
 * 获取用户创建的发票列表
 */
/*
export const syncInvoiceListAction = atom(null, (_, set) => {
  queryInvoiceList().then((list) => {
    set(invoiceListAtom, list);
  });
});

export const saveInvoiceItemAction = atom(
  null,
  (_, set, update: IInvoice) => {
    console.log('saveInvoiceItemAction', update);
    invoice.create(update).then((resp) => {
      if (resp.code === 0) {
        queryInvoiceList().then((list) => {
          set(invoiceListAtom, list);
        });
      }
    });
  },
);

// export const updateInvoiceItemAction = atom(null, (_, set, update) => {
//   console.log('updateInvoiceItemAction', update);
// });
*/
