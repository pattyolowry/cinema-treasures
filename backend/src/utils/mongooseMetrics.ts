import { Schema } from "mongoose";
import { dbOperationsTotal } from "../services/metricService";

export const mongooseMetricsPlugin = (schema: Schema) => {
  const trackedQueryOperations = [
    "find",
    "findOne",
    "findOneAndUpdate",
    "updateOne",
    "updateMany",
    "deleteOne",
  ] as const;

  for (const operation of trackedQueryOperations) {
    schema.post(operation, function (this) {
      const labels = {
        operation,
        collection: this.model?.collection?.name ?? "unknown",
        status: "success",
      };

      dbOperationsTotal.inc(labels);
    });
  }

  schema.post("save", function (this) {
    if (this.$isSubdocument) return;
    const labels = {
      operation: "save",
      collection: this.collection?.name ?? "unknown",
      status: "success",
    };

    dbOperationsTotal.inc(labels);
  });
};
