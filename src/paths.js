const path = require('path');
const argv = require('yargs').argv;
const storeHost = argv.store;
const outputFolder = path.resolve(`../${storeHost}/dist`);
const noMinifiedFolder = path.resolve(`../${storeHost}/dist/noMinifiedFolder`);

module.exports = {
  stylesheetsPath: function (folder) {
    if (folder === outputFolder) {
      return {
        src: `../${storeHost}/assets/sass/**/!(custom_style).scss`,
        dist: `${folder}/public/stylesheets`,
      };
    } else if (folder === noMinifiedFolder) {
      return {
        src: `../${storeHost}/assets/sass/**/!(custom_style).scss`,
        dist: `${folder}/assets/sass`,
      };
    }
  },
  customStylesheetsPath: function (folder) {
    if (folder === outputFolder) {
      return {
        src: `../${storeHost}/assets/custom-stylesheets/**/*.css`,
        dist: `${folder}/public/stylesheets`,
      };
    } else if (folder === noMinifiedFolder) {
      return {
        src: `../${storeHost}/assets/custom-stylesheets/**/*.css`,
        dist: `${folder}/assets/custom-stylesheets`,
      };
    }
  },
  javascriptsPath: function (folder) {
    if (folder === outputFolder) {
      return {
        src: `../${storeHost}/assets/javascripts/**/*.js`,
        dist: `${folder}/public/javascripts`,
        entryPoints: [
          `../${storeHost}/assets/javascripts/!(*.min).js`,
          `../${storeHost}/assets/javascripts/pages/!(*.min).js`,
        ],
      };
    } else if (folder === noMinifiedFolder) {
      return {
        src: `../${storeHost}/assets/javascripts/**/*.js`,
        dist: `${folder}/assets/javascripts`,
        entryPoints: [
          `../${storeHost}/assets/javascripts/!(*.min).js`,
          `../${storeHost}/assets/javascripts/pages/!(*.min).js`,
        ],
      };
    }
  },
  imagesPath: function (folder) {
    if (folder === outputFolder) {
      return {
        src: [
          `../${storeHost}/assets/images/**/*.{png,jpg,jpeg,gif,svg,ico,xml,json}`
        ],
        dist: `${folder}/public/images`,
      };
    } else if (folder === noMinifiedFolder) {
      return {
        src: [
          `../${storeHost}/assets/images/**/*.{png,jpg,jpeg,gif,svg,ico,xml,json}`
        ],
        dist: `${folder}/assets/images`,
      };
    }
  },
  fontsPath: function (folder) {
    if (folder === outputFolder) {
      return {
        src: `../${storeHost}/assets/fonts/**/*.{woff2,woff,ttf,otf,eot,svg}`,
        dist: `${folder}/public/fonts`,
      };
    } else if (folder === noMinifiedFolder) {
      return {
        src: `../${storeHost}/assets/fonts/**/*.{woff2,woff,ttf,otf,eot,svg}`,
        dist: `${folder}/assets/fonts`,
      };
    }
  },
  jsonPath: function (folder) {
    if (folder === outputFolder) {
      return {
        src: `../${storeHost}/assets/*.json`,
        dist: `${folder}/public`,
      };
    } else if (folder === noMinifiedFolder) {
      return {
        src: `../${storeHost}/assets/*.json`,
        dist: `${folder}/assets`,
      };
    }
  },
  liquidsPath: function (folder) {
    if (folder === outputFolder) {
      return {
        src: `../${storeHost}/liquids/**/*.liquid`,
        dist: folder,
        excludes: [`!../${storeHost}/liquids/partials/common/**`,`!../${storeHost}/liquids/partials/components/**`, `!../${storeHost}/liquids/partials/content/**`, `!../${storeHost}/liquids/partials/pages/components/**`]
      };
    } else if (folder === noMinifiedFolder) {
      return {
        src: `../${storeHost}/liquids/**/*.liquid`,
        dist: `${folder}/liquids`,
        excludes: [`!../${storeHost}/liquids/partials/common/**`,`!../${storeHost}/liquids/partials/components/**`, `!../${storeHost}/liquids/partials/content/**`]
      };
    }
  },
  htmlPath: function (folder) {
    if (folder === outputFolder) {
      return {
        src: `../${storeHost}/liquids/**/*.html`,
        dist: folder,
      };
    } else if (folder === noMinifiedFolder) {
      return {
        src: `../${storeHost}/liquids/**/*.html`,
        dist: `${folder}/liquids`,
      };
    }
  },
  faviconPath: function (folder) {
    if (folder === outputFolder) {
      return {
        src: `../${storeHost}/assets/*.ico`,
        dist: `${folder}/public`,
      };
    } else if (folder === noMinifiedFolder) {
      return {
        src: `../${storeHost}/assets/*.ico`,
        dist: `${folder}/assets`,
      };
    }
  },
  documentationsPath: function (folder) {
    if (folder === outputFolder) {
      return {
        src: `../${storeHost}/docs/*.md`,
        dist: `${folder}/public/docs`
      };
    } else if (folder === noMinifiedFolder) {
      return {
        src: `../${storeHost}/docs/*.md`,
        dist: `${folder}/assets/docs`
      };
    }
  },
  robotsPath: function (folder) {
    if (folder === outputFolder) {
      return {
        src: `../${storeHost}/assets/robots.txt`,
        dist: `${folder}/public`,
      };
    } else if (folder === noMinifiedFolder) {
      return {
        src: `../${storeHost}/assets/robots.txt`,
        dist: `${folder}/assets`,
      };
    }
  },
  sitemapPath: function (folder) {
    if (folder === outputFolder) {
      return {
        src: `../${storeHost}/assets/sitemap.xml`,
        dist: `${folder}/public`,
      };
    } else if (folder === noMinifiedFolder) {
      return {
        src: `../${storeHost}/assets/sitemap.xml`,
        dist: `${folder}/assets`,
      };
    }
  }
};
