const NewsModel = require("../../models/level1/createNews.model");
const NewsTypeModel = require("../../models/level1/newsType.model");
const NewsLikeAndDislikeDBModel = require("../../models/level1/newsLikeAndDislike.model");
const {
  dataValidationMethode,
  dataValidationFn,
} = require("../../core/utility/dataValidationMethode");
const { dateGenerator } = require("../../core/utility/date-generator");
const uploadMedia = require("../../core/utility/upload");
const tokenDeCoded = require("../../core/utility/tokenDeCoded");
// const getImageUrl = require("../../core/utility/upload");

const createNews = async (req, res, nex) => {
  if (req.body) {
    const {
      title,
      googleTitle,
      description,
      studyTime,
      categoriesList,
      titleCategories,
      useInCooking,
      keyPoints,
      rating,
    } = req.body;
    if (
      title != "" &&
      googleTitle != "" &&
      description != "" &&
      studyTime != "" &&
      categoriesList.length != 0 &&
      useInCooking.title != "" &&
      useInCooking.tips.title != "" &&
      useInCooking.tips.description != "" &&
      keyPoints.length != 0 &&
      titleCategories != ""
    ) {
      const newNews = new NewsModel({
        image: [],
        title,
        titleCategories,
        description,
        googleTitle,
        updateAt: dateGenerator(),
        createAt: dateGenerator(),
        categoriesList,
        useInCooking,
        keyPoints,
        studyTime,
        newsItems: null,
        rating,
        likeCount: "0",
        dislikeCount: "0"
      });
      await newNews.save();
      return res.status(200).json({ message: "مقاله جدید با موفقیت ساخته شد", data: newNews });
    } else {
      return res
        .status(400)
        .json({ message: "لطفا تمامی فیلدها را با دقت پر کنید" });
    }
  } else {
    return res.status(400).json({ message: "فیلدها خالیست" });
  }
};

const updateNews = async (req, res, next) => {
  if (req.body) {
    const {
      title,
      titleCategories,
      description,
      googleTitle,
      updateAt,
      createAt,
      categoriesList,
      useInCooking,
      keyPoints,
      studyTime,
      newsItems,
      rating,
    } = req.body;
    if (
      title != "" &&
      googleTitle != "" &&
      createAt != "" &&
      updateAt != "" &&
      newsItems.length >= 0 &&
      rating != "" &&
      description != "" &&
      studyTime != "" &&
      categoriesList.length != 0 &&
      useInCooking.title != "" &&
      useInCooking.tips.title != "" &&
      useInCooking.tips.description != "" &&
      keyPoints.length != 0 &&
      titleCategories != ""
    ) {
      try {
        const { NewsId } = req.params;
        const updateNews = await NewsModel.updateOne(
          { _id: NewsId },
          {
            $set: {
              title,
              titleCategories,
              description,
              googleTitle,
              updateAt,
              createAt,
              categoriesList,
              useInCooking,
              keyPoints,
              studyTime,
              newsItems,
              rating,
            },
          },
        );
        if (updateNews.acknowledged) {
          return res
            .status(200)
            .json({ message: "مقاله جدید با موفقیت ساخته شد" });
        } else {
          return res
            .status(500)
            .json({ message: "مشکلی پیش اومد لطفا مجدد انتحان کنید" });
        }
      } catch (error) {
        return res
          .status(500)
          .json({ message: "ارور سمت سرور", message2: error.message });
      }
    } else {
      return res
        .status(400)
        .json({ message: "لطفا تمامی فیلدها را با دقت پر کنید" });
    }
  } else {
    return res.status(400).json({ message: "فیلدها خالیست" });
  }
};

const addNewsImage = async (req, res, next) => {
  try {
    const { NewsId } = req.params;
    // const uploadImage = getImageUrl.getImageUrl(req, req.file)
    // const imageUrl = await useUploadImage(req.file.buffer, "uploads");
    const imageUrl = await uploadMedia(req.file.buffer, req.file.originalname, req.file.mimetype);
    const findData = await NewsModel.findOne({ _id: NewsId });
    await NewsModel.updateOne(
      { _id: NewsId },
      { $set: { image: [...findData.image, { src: imageUrl }] } },
    );
    const updatedNews = await NewsModel.findOne({ _id: NewsId });
    return res
      .status(201)
      .json({ message: "عکس با موفقیت اضافه شد", data: updatedNews });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "ارور سمت سرور", message2: error.message });
  }
};

const createNewsItem = async (req, res, next) => {
  if (req.body) {
    const { NewsId } = req.params;
    const { title, miniDescription } = req.body;
    const imageUrl = await useUploadImage(req.file.buffer, "uploads");
    console.log(imageUrl, title, miniDescription);
    if (title && title != "" && miniDescription && miniDescription != "") {
      await NewsModel.updateOne(
        { _id: NewsId },
        {
          $set: {
            newsItems: [
              {
                image: imageUrl,
                title: title,
                miniDescribe: miniDescription,
              },
            ],
          },
        },
      );
      const updateData = await NewsModel.findOne({ _id: NewsId });
      return res
        .status(201)
        .json({ message: "اطلاعات با موفقیت اضافه شد", data: updateData });
    } else {
      return res
        .status(400)
        .json({ message: "لطفا تمامی فیلدها را با دفت پر گنید" });
    }
  } else {
    return res.status(400).json({ message: "فیلدها خالیست" });
  }
};

const getAllNews = async (req, res, next) => {
  try {
    const { RowsOfPage, TypeId } = req.query;
    let fullData;
    const findData = await NewsModel.find();
    let filteredData = null;
    if (TypeId && TypeId != "") {
      const findType = await ProductType.findOne({ _id: TypeId });
      filteredData = findData.filter((el) =>
        el.categoriesList.includes(findType.name),
      );
    }

    if (filteredData && RowsOfPage && RowsOfPage != "") {
      filteredData = filteredData.slice(0, RowsOfPage);
    } else if (RowsOfPage && RowsOfPage != "") {
      filteredData = findData.slice(0, RowsOfPage);
    }

    if (filteredData) {
      return res
        .status(200)
        .json({ data: filteredData, totalCount: filteredData.length, allTotalCount:  findData.length});
    } else {
      return res
        .status(200)
        .json({ data: findData, totalCount: findData.length, allTotalCount:  findData.length });
    }
  } catch (error) {
    return res.status(500).json({ message: "ارور سمت سرور" });
  }
};

const getTopNews = async (req, res, next) => {
  try {
    let newsData = await NewsModel.find();
    newsData = newsData.filter((el) => Number(el.rating) == 6);
    // const randomNum = Math.round(Math.random())*newsData.length - 1
    // const startIndex = randomNum >= 3 ? randomNum - 3 : 0
    newsData = newsData.slice(0, 3);
    return res
      .status(200)
      .json({ data: newsData, totalCount: newsData.length });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "ارور سمت سرور", message2: error.message });
  }
};

const getNewsByRate = async (req, res, next) => {
  try {
    const fullData = await NewsModel.find({ rating: "4" });
    return res
      .status(200)
      .json({ data: fullData, totalCount: fullData.length });
  } catch (error) {
    return res.status(500).json({ message: "ارور سمت سرور" });
  }
};

const getSingleNews = async (req, res, next) => {
  try {
    const { newsId } = req.params;
    const findData = await NewsModel.findOne({ _id: newsId });
    if (findData) {
      return res.status(200).json({ data: findData });
    } else {
      return res.status(200).json({ message: "دیتا یافت نشد" });
    }
  } catch (error) {
    return res
      .status(500)
      .json({ message: "ارور سمت سرور", message2: error.message });
  }
};

const getSimilarNewsByType = async (req, res, next) => {
  try {
    const { NewsId } = req.params;
    const findDataFromNewsList = await NewsModel.findOne({ _id: NewsId });
    const findDataFromTypeList = await ProductType.findOne({
      name: findDataFromNewsList.titleCategories,
    });
    const newData = await NewsModel.find({
      titleCategories: findDataFromTypeList.name,
    });
    return res.status(200).json({ data: newData });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "ارور سمت سرور", message2: error.message });
  }
};

const addNewsRate = async (req, res, next) => {
  try {
    const { NewsId } = req.params;
    const userId = tokenDeCoded(req).payload.id;

    const result = await NewsLikeAndDislikeDBModel.updateOne(
      {
        newsId: NewsId,
      },
      {
        $pull: { dislikeDB: userId },
        $addToSet: { likeDB: userId },
      },
      { upsert: true },
    );

    const findData = await NewsLikeAndDislikeDBModel.findOne({
      newsId: NewsId,
    });

    await NewsModel.findByIdAndUpdate(
      NewsId,
      {
        $set: {
          likeCount: findData.likeDB.length.toString(),
          dislikeCount: findData.dislikeDB.length.toString(),
          rating: findData.likeDB.length.toString(),
        },
      },
      { new: true },
    );

    if (result.matchedCount && result.modifiedCount === 0) {
      return res
        .status(200)
        .json({ message: "شما قبلاً این خبر را لایک کرده‌اید" });
    }

    return res.status(200).json({ message: "لایک با موفقیت ثبت شد" });
  } catch (error) {
    return res.status(500).json({ message: "ارور سمت سرور" });
  }
};

const deleteNewsRate = async (req, res, next) => {
  try {
    const { NewsId } = req.params;
    const userId = tokenDeCoded(req).payload.id;
    const newsModel = new NewsModel();

    const result = await NewsLikeAndDislikeDBModel.updateOne(
      {
        newsId: NewsId,
      },
      {
        $pull: { likeDB: userId },
        $addToSet: { dislikeDB: userId },
      },
      { upsert: true },
    );

    const findData = await NewsLikeAndDislikeDBModel.findOne({
      newsId: NewsId,
    });

    await NewsModel.findByIdAndUpdate(
      NewsId,
      {
        $set: {
          dislikeCount: findData.dislikeDB.length.toString(),
          likeCount: findData.likeDB.length.toString(),
        },
      },
      { new: true },
    );

    if (result.matchedCount && result.modifiedCount === 0) {
      return res
        .status(200)
        .json({ message: "شما قبلاً این خبر را دیسلایک کرده‌اید" });
    }

    return res.status(200).json({ message: "دیسلایک با موفقیت ثبت شد" });
  } catch (error) {
    return res.status(500).json({ message: "ارور سمت سرور" });
  }
};

const deleteNews = async (req, res, next) => {
  try {
    const { NewsId } = req.params;
    const deleted = await NewsModel.deleteOne({ _id: NewsId });
    if (deleted.acknowledged) {
      return res
        .status(200)
        .json({ message: "مقاله مورد نظر با موفقیت حذف شد" });
    } else {
      return res
        .status(200)
        .json({ message: "مشکلی پیش اومده، لطفا مجدد امتحان کنید" });
    }
  } catch (error) {
    return res
      .status(500)
      .json({ message: "ارور سمت سرور", message2: error.message });
  }
};

module.exports = {
  createNews,
  createNewsItem,
  getAllNews,
  getTopNews,
  getNewsByRate,
  getSingleNews,
  addNewsImage,
  updateNews,
  getSimilarNewsByType,
  addNewsRate,
  deleteNewsRate,
  deleteNews
};
