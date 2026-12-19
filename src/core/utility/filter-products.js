const ProductTypeDB = require("../../models/level1/productType.model");
const ProductCountry = require("../../models/level1/exportingCountry.model");

const filterProducts = async (
  productList,
  pageNumber,
  rowsOfPage,
  query,
  productType,
  productQuality,
  lssuingCountry,
  minPrice,
  maxPrice
) => {

  let typeName = null;
  let countryName = null;

  if (productType) {
    const type = await ProductTypeDB.findById(productType);
    typeName = type?.name;
  }

  if (lssuingCountry) {
    const country = await ProductCountry.findById(lssuingCountry);
    countryName = country?.name;
  }

  let filtered = productList.filter(product => {

    if (
      query &&
      product.title.toLowerCase().indexOf(query.toLowerCase()) === -1
    ) {
      return false;
    }

    if (
      typeName &&
      !product.type.includes(typeName)
    ) {
      return false;
    }

    if (
      productQuality &&
      product.quality !== productQuality
    ) {
      return false;
    }

    if (
      countryName &&
      product.xportingCountry !== countryName
    ) {
      return false;
    }

    if (
      minPrice !== undefined &&
      !Number.isNaN(minPrice) &&
      product.price < minPrice
    ) {
      return false;
    }

    if (
      maxPrice !== undefined &&
      !Number.isNaN(maxPrice) &&
      product.price > maxPrice
    ) {
      return false;
    }

    return true;
  });

  if (pageNumber && rowsOfPage) {
    const start = (pageNumber - 1) * rowsOfPage;
    const end = start + rowsOfPage;

    filtered = filtered.slice(start, end);
  }

  return filtered;
};

module.exports = { filterProducts };