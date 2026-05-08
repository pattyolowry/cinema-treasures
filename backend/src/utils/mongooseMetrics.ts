import { Schema } from "mongoose";
import {
  dbOperationsTotal,
  dbOperationsDuration,
} from "../services/metricService";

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
    schema.pre(operation, function (this: any) {
      this._metricsStart = process.hrtime.bigint();
    });

    schema.post(operation, function (this: any) {
      const labels = {
        operation,
        collection: this.model?.collection?.name ?? "unknown",
        status: "success",
      };

      dbOperationsTotal.inc(labels);

      const start = this._metricsStart;
      if (!start) {
        return;
      }
      const durationSec = Number(process.hrtime.bigint() - start) / 1e9;
      dbOperationsDuration.observe(labels, durationSec);
    });
  }

  schema.pre("save", function (this) {
    this._metricsStart = process.hrtime.bigint();
  });

  schema.post("save", function (this) {
    if (this.$isSubdocument) return;
    const labels = {
      operation: "save",
      collection: this.collection?.name ?? "unknown",
      status: "success",
    };

    dbOperationsTotal.inc(labels);

    const start = this._metricsStart as bigint | undefined;
    if (!start) {
      return;
    }
    const durationSec = Number(process.hrtime.bigint() - start) / 1e9;
    dbOperationsDuration.observe(labels, durationSec);
  });
};
